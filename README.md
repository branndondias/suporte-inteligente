# Suporte Inteligente

Projeto de engenharia de IA que utiliza RAG (Retrieval-Augmented Generation) e um LLM (modelo de linguagem) para atendimento com respostas fundamentadas em documentos.

A busca semântica recupera os trechos relevantes dos documentos cadastrados. O LLM gera a resposta a partir desse conteúdo e a API devolve as fontes usadas.

O nome do pacote npm é `suporte-inteligente` (`0.0.1`).

> **Estado do projeto: estrutura inicial.** O repositório contém a aplicação inicial do NestJS. Há uma única rota HTTP implementada. Cadastro de documentos, upload de arquivos, divisão em chunks, embeddings, busca vetorial, respostas RAG, PostgreSQL, pgvector, Prisma, API da OpenAI e Docker Compose estão **planejados**. Eles não existem no código-fonte e não são descritos abaixo como funcionalidades em funcionamento.

[![Node.js](https://img.shields.io/badge/Node.js-%3E%3D%2020-339933?logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![NestJS](https://img.shields.io/badge/NestJS-12-E0234E?logo=nestjs&logoColor=white)](https://nestjs.com/)
[![TypeScript](https://img.shields.io/badge/TypeScript-6-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-planejado-4169E1?logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![Licença](https://img.shields.io/badge/licen%C3%A7a-UNLICENSED-lightgrey)](#licença)

| Área | Estado |
| --- | --- |
| Aplicação HTTP em NestJS (módulos ES) | Implementada |
| `GET /` | Implementado |
| Testes unitários e de ponta a ponta do `GET /` com Vitest | Implementados |
| Pipeline RAG, persistência e contêineres | Planejados |

## Problema

Respostas de atendimento que dependem de documentos internos são difíceis de manter corretas. A busca por palavras-chave perde paráfrases. Um modelo de linguagem sem o texto do documento inventa detalhes ou responde com conhecimento geral que não corresponde ao material cadastrado.

O Suporte Inteligente deve ficar entre a pergunta e um conjunto controlado de documentos. A recuperação seleciona trechos que estão de fato armazenados. A geração fica limitada a esse contexto, e a resposta deve citar os trechos usados.

Esse comportamento é o objetivo do produto. Ele ainda não está disponível na aplicação em execução.

## Objetivos

- Receber e gerenciar os documentos que o fluxo de atendimento pode usar.
- Transformar arquivos PDF e texto puro em conteúdo pesquisável.
- Dividir esse texto em chunks, gerar embeddings e armazenar os vetores no PostgreSQL com pgvector.
- Responder a uma pergunta com busca por similaridade, montagem de contexto e uma chamada ao modelo de linguagem.
- Devolver as fontes que fundamentaram a resposta.
- Manter a superfície HTTP em módulos NestJS, para que ingestão e consulta evoluam de forma independente.

## Como o RAG deve funcionar

A geração aumentada por recuperação separa **o que o sistema conhece** (os documentos) de **como a resposta é escrita** (o modelo de linguagem).

1. Os documentos são cadastrados e o texto é extraído.
2. O texto é dividido em chunks pequenos o bastante para gerar embeddings e recuperar com precisão.
3. Cada chunk vira um vetor de embedding.
4. Os vetores e os metadados dos chunks são armazenados juntos.
5. A pergunta recebe o embedding com o mesmo modelo.
6. A busca pelo vizinho mais próximo devolve os chunks mais parecidos com a pergunta.
7. Esses chunks viram o contexto do prompt.
8. O modelo escreve a resposta a partir desse contexto.
9. A API devolve a resposta e os chunks de origem.

Nada em `src/` executa esses passos. Os diagramas das seções seguintes descrevem esse desenho alvo.

## Arquitetura

Layout alvo. O processo NestJS deste repositório não se conecta a um banco de dados nem a uma API externa de modelo.

```mermaid
flowchart LR
  subgraph cliente [Cliente]
    Usuario[Usuário]
  end

  subgraph api [API NestJS - o processo atual é o app inicial]
    Http[Camada HTTP]
    Ingestao[Ingestão - planejada]
    Pergunta[Resposta a perguntas - planejada]
  end

  subgraph dados [Dados e modelos - planejados]
    PG[(PostgreSQL + pgvector)]
    Embed[API de embeddings]
    LLM[Modelo de linguagem]
  end

  Usuario --> Http
  Http --> Ingestao
  Http --> Pergunta
  Ingestao --> Embed
  Embed --> PG
  Pergunta --> PG
  Pergunta --> LLM
```

Hoje o processo é só a camada HTTP: `main.ts` sobe o `AppModule`, e o `AppController` delega ao `AppService`.

## Ingestão de documentos

Fluxo planejado. Ainda não há código de upload, extração, divisão em chunks ou embeddings.

```mermaid
sequenceDiagram
  participant Cliente
  participant API as API NestJS
  participant Armazenamento as PostgreSQL + pgvector
  participant Modelo as Modelo de embedding

  Cliente->>API: Cadastra um documento PDF ou TXT
  API->>API: Extrai o texto
  API->>API: Divide o texto em chunks
  API->>Modelo: Gera o embedding de cada chunk
  Modelo-->>API: Vetores
  API->>Armazenamento: Persiste documento, chunks e vetores
  API-->>Cliente: Registro do documento
```

Restrições que esse fluxo precisa respeitar quando for construído:

- A qualidade da extração de PDF varia conforme o arquivo foi produzido. Páginas digitalizadas precisam de uma camada de texto à parte; esse passo não está definido no repositório.
- O tamanho do chunk equilibra precisão na recuperação e contexto suficiente para o modelo responder.
- Os embeddings precisam permanecer alinhados ao modelo que gera o embedding das perguntas. Misturar modelos torna a similaridade sem sentido.

## Recuperação e geração de respostas

Fluxo planejado. Não há endpoint de pergunta, índice vetorial nem montagem de prompt.

```mermaid
sequenceDiagram
  participant Cliente
  participant API as API NestJS
  participant Armazenamento as PostgreSQL + pgvector
  participant Modelo as Modelo de linguagem

  Cliente->>API: Envia uma pergunta
  API->>Modelo: Gera o embedding da pergunta
  Modelo-->>API: Vetor da consulta
  API->>Armazenamento: Busca por similaridade
  Armazenamento-->>API: Chunks com maior pontuação
  API->>API: Monta o contexto com esses chunks
  API->>Modelo: Gera a resposta a partir do contexto
  Modelo-->>API: Texto da resposta
  API-->>Cliente: Resposta e trechos de origem
```

A falha útil é um conjunto de recuperação vazio ou fraco. A API deve informar que os documentos não sustentam uma resposta, em vez de deixar o modelo preencher a lacuna. Essa política é um requisito do fluxo futuro de consulta, não o comportamento atual.

## Tecnologias

As versões abaixo seguem os intervalos do `package.json`. **Em uso** significa que a dependência ou o script está neste repositório. **Planejada** significa que faz parte do escopo declarado e ainda não está instalada nem configurada aqui.

| Tecnologia | Estado | Papel |
| --- | --- | --- |
| Node.js | Em uso | Runtime. O `@nestjs/core` declara `node >= 20`. |
| NestJS 12 (`@nestjs/common`, `@nestjs/core`, `@nestjs/platform-express` `^12.0.1`) | Em uso | Estrutura HTTP: módulos, controllers e providers. O Express é o adaptador HTTP. |
| TypeScript `^6.0.2` | Em uso | Compilação estrita. `module` e `moduleResolution` são `nodenext`. O alvo é `ES2023`. |
| RxJS `^7.8.1` e `reflect-metadata` | Em uso | Dependências de runtime do NestJS que vieram com o projeto inicial. |
| Vitest `^4.1.2` | Em uso | Testes unitários (`*.spec.ts`) e de ponta a ponta (`*.e2e-spec.ts`). |
| Supertest `^7.0.0` | Em uso | Asserções HTTP no teste de ponta a ponta. |
| oxlint `^1.58.0` | Em uso | Lint via `npm run lint`. |
| Prettier `^3.4.2` | Em uso | Formatação via `npm run format`. Aspas simples e vírgula final. |
| PostgreSQL | Planejado | Fonte de verdade para documentos, chunks e metadados. |
| pgvector | Planejado | Busca por similaridade no mesmo banco dos dados relacionais, para que texto e vetores fiquem na mesma fronteira transacional. |
| Prisma ORM | Planejado | Schema, migrations e acesso tipado aos dados. Não há `schema.prisma`. |
| API da OpenAI | Planejada | Geração de embeddings e de respostas. Nenhum cliente está instalado. |
| Docker e Docker Compose | Planejados | API e PostgreSQL reproduzíveis. Não há `Dockerfile` nem arquivo Compose. |

PostgreSQL com pgvector é a escolha prevista no lugar de um banco vetorial separado, para consultar metadados e embeddings juntos. O Prisma é a escolha prevista no lugar de SQL escrito à mão para as migrations, quando o schema existir. São motivos de desenho, não uma camada de dados implementada.

## Estrutura do repositório

Arquivos da aplicação versionados. `node_modules/`, `dist/` e a saída de cobertura são gerados e estão no `.gitignore`.

```text
suporte-inteligente/
├── src/
│   ├── app.controller.ts        # GET /
│   ├── app.controller.spec.ts   # teste unitário
│   ├── app.module.ts            # módulo raiz
│   ├── app.service.ts           # devolve a string de hello
│   └── main.ts                  # bootstrap; porta PORT ou 3000
├── test/
│   └── app.e2e-spec.ts          # GET / via HTTP
├── .gitignore
├── .prettierrc
├── nest-cli.json                # raiz do código: src
├── oxlint.json
├── package.json
├── package-lock.json
├── tsconfig.json
├── tsconfig.build.json          # compila só src
├── vitest.config.ts
├── vitest.config.e2e.ts
└── README.md
```

O `package.json` define `"type": "module"`. Os imports locais usam a extensão `.js` de forma explícita, e o TypeScript resolve esses caminhos para os fontes `.ts` no modo `nodenext`.

## Pré-requisitos

- Node.js 20 ou mais recente, faixa declarada pelo `@nestjs/core`. O Vitest declara `^20 || ^22 || >=24`.
- npm. As dependências estão travadas no `package-lock.json` (lockfile versão 3).
- A CLI do Nest é uma dev dependency. A cadeia dela traz o `@angular-devkit/core`, que declara Node.js `^22.22.3 || ^24.15.0 || >=26.0.0`. Use uma versão de Node.js dentro dessa faixa ao rodar comandos `nest` (`npm run start`, `npm run build`), para a CLI ficar alinhada ao próprio campo de engine.

O Git só é necessário para clonar o repositório. Docker, PostgreSQL, Prisma e uma chave da API da OpenAI não são necessários para executar o que está implementado.

## Instalação

```bash
git clone https://github.com/branndondias/suporte-inteligente.git
cd suporte-inteligente
npm install
```

O `npm install` instala as dependências iniciais do NestJS e a cadeia do Vitest. Ele não sobe um banco nem baixa um modelo.

## Variáveis de ambiente

Não existe arquivo `.env.example`. A aplicação não carrega dotenv e não registra `@nestjs/config`. Um arquivo `.env` no diretório do projeto é ignorado pelo Git e **não** é lido pelo `main.ts`, a menos que as variáveis sejam exportadas no ambiente do processo.

A única variável que o código lê:

| Variável | Obrigatória | Padrão | Onde |
| --- | --- | --- | --- |
| `PORT` | Não | `3000` | `src/main.ts`, via `process.env.PORT ?? 3000` |

URLs de banco, chaves de API, nomes de modelo de embedding e parâmetros de chunk não estão definidos. Eles serão documentados no `.env.example` quando esse arquivo for adicionado. Não versione segredos. O `.gitignore` já ignora `.env`, `.env.local`, `.env.development.local`, `.env.test.local` e `.env.production.local`.

## Docker Compose

O Docker Compose faz parte do ambiente planejado e ainda não está disponível neste repositório. Não há `Dockerfile` nem arquivo `docker-compose`, então não existe comando de contêiner para executar.

Quando essa configuração existir, a expectativa é subir o processo da API e uma instância de PostgreSQL com pgvector. Até esses arquivos entrarem no repositório, use os comandos locais de Node.js abaixo.

## Execução local

Desenvolvimento, com recarga ao alterar arquivos:

```bash
npm run start:dev
```

Outros scripts definidos no `package.json`:

| Script | Comando | Função |
| --- | --- | --- |
| `start` | `nest start` | Sobe uma vez |
| `start:dev` | `nest start --watch` | Sobe e recarrega |
| `start:debug` | `nest start --debug --watch` | Sobe com o inspector e recarrega |
| `build` | `nest build` | Compila para `dist/` |
| `start:prod` | `node dist/main` | Executa a saída compilada. Rode `build` antes |
| `lint` | `oxlint src/ test/` | Analisa o código da aplicação e dos testes |
| `format` | `prettier --write "src/**/*.ts" "test/**/*.ts"` | Formata os fontes TypeScript |

Quando `PORT` não está definida, o processo escuta na porta 3000. O Nest registra a URL na inicialização. Encerre o processo com `Ctrl+C`.

## Endpoints da API

Não há prefixo global, versionamento, autenticação nem documento OpenAPI configurados.

| Método | Caminho | Estado | Comportamento |
| --- | --- | --- | --- |
| `GET` | `/` | Implementado | Devolve o texto `Hello World!` |

Cadastro de documentos, upload e perguntas não estão implementados. Eles não aparecem aqui com caminhos ou corpos de requisição, porque esses contratos não existem no código.

## Exemplos de requisição e resposta

Suba a aplicação e chame a rota raiz:

```bash
curl http://localhost:3000/
```

Se `PORT` estiver definida, troque `3000` por esse valor.

O status da resposta é `200`. O corpo é o texto puro:

```text
Hello World!
```

O teste de ponta a ponta em `test/app.e2e-spec.ts` verifica esse status e esse corpo. Exemplos de pergunta e de citação de fontes ficam de fora até existir uma rota de consulta.

## Testes

O Vitest está configurado em dois arquivos. `vitest.config.ts` inclui `**/*.spec.ts`. `vitest.config.e2e.ts` inclui `**/*.e2e-spec.ts`. Os globals estão habilitados, e o `vite-tsconfig-paths` resolve os aliases de caminho do TypeScript.

```bash
npm test
```

`npm test` executa `vitest run` (uma passagem única dos testes unitários). O teste unitário atual verifica se `AppController.getHello()` devolve `Hello World!`.

| Script | O que executa |
| --- | --- |
| `npm test` | Testes unitários uma vez |
| `npm run test:watch` | Vitest em modo watch |
| `npm run test:cov` | Testes unitários com cobertura (`@vitest/coverage-v8`) |
| `npm run test:debug` | Vitest com `--inspect-brk` e sem paralelismo de arquivos |
| `npm run test:e2e` | Testes de ponta a ponta. Sobe a aplicação Nest e chama `GET /` |

A saída de cobertura fica em `coverage/`, que está no `.gitignore`.

## Roteiro

O que já está implementado fica marcado. O restante é escopo planejado e ainda não começou no código.

- [x] Aplicação NestJS em módulos ECMAScript
- [x] `GET /` devolvendo uma string fixa
- [x] Teste unitário e de ponta a ponta com Vitest para essa rota
- [x] Scripts de lint e formatação
- [ ] Publicar uma licença de código aberto (o pacote está `UNLICENSED` e `private`)
- [ ] Adicionar `.env.example` e um módulo de configuração
- [ ] Adicionar Docker Compose para a API e o PostgreSQL
- [ ] Adicionar schema e migrations do Prisma
- [ ] Cadastrar e gerenciar documentos
- [ ] Enviar arquivos PDF e TXT
- [ ] Extrair o texto dos documentos
- [ ] Dividir os documentos em chunks
- [ ] Gerar embeddings
- [ ] Armazenar embeddings no PostgreSQL com pgvector
- [ ] Buscar por similaridade vetorial
- [ ] Recuperar os trechos mais relevantes
- [ ] Montar o contexto do modelo a partir desses trechos
- [ ] Gerar uma resposta RAG
- [ ] Devolver as fontes usadas na resposta

## Decisões de arquitetura e desafios técnicos

**O que o código faz hoje.** O projeto inicial mantém o HTTP no `AppController` e a string de resposta no `AppService`, ligados pelo `AppModule`. Essa divisão é o encaixe que as próximas funcionalidades devem seguir: controllers finos, com ingestão e recuperação em providers próprios. O compilador é estrito, emite declarações e source maps, e a configuração de build exclui os testes de `dist/`.

**Por que RAG, quando o pipeline existir.** O modelo não deve ser a fonte de verdade do conteúdo de atendimento. A busca por similaridade seleciona um conjunto pequeno de chunks, o prompt carrega esses chunks e a resposta os nomeia. Quem chama a API consegue conferir a resposta no mesmo texto que o modelo viu.

**Por que um único banco é o armazenamento previsto.** Linhas de documento, texto dos chunks e vetores precisam permanecer consistentes. O pgvector mantém a busca pelo vizinho mais próximo ao lado dos metadados (id do documento, ordem do chunk, nome do arquivo) que uma citação de fonte exige. Um segundo serviço vetorial criaria um problema de sincronização que este projeto não precisa na escala planejada.

**Desafios ainda em aberto.** Estão listados para o desenho permanecer honesto. Nenhum deles tem implementação ou resultado medido neste repositório.

- As fronteiras dos chunks podem cortar um procedimento ao meio ou juntar seções sem relação. Tamanho e sobreposição ainda não foram escolhidos.
- Dois modelos de embedding, ou duas versões do mesmo modelo, não são comparáveis. Ingestão e consulta precisam registrar qual modelo produziu os vetores.
- Uma recuperação fraca deve recusar a resposta. O limiar e a mensagem de recusa não estão definidos.
- A extração de texto de PDF é irregular. O repositório ainda não decide como arquivos ilegíveis são reportados.
- Chamadas de embedding e de conclusão são externas, pagas e sensíveis à latência. Tempos limite, novas tentativas e o que entra em log precisam ser decididos antes de qualquer chave ser usada. Segredos ficam fora do Git.

## Contribuição

Não há guia de contribuição separado, template de issue nem fluxo de integração contínua no repositório.

1. Faça um fork e crie uma branch a partir de `main`.
2. Mantenha o comportamento novo dentro de módulos NestJS, em vez de ampliar o `AppController` sem um provider correspondente.
3. Adicione ou atualize um teste `*.spec.ts` para o comportamento unitário e um teste `*.e2e-spec.ts` quando a mudança for visível via HTTP.
4. Rode `npm test`, `npm run test:e2e` e `npm run lint` antes de abrir o pull request.
5. No pull request, diga se a mudança faz parte da superfície já implementada ou de uma capacidade ainda planejada. Não marque itens do roteiro como concluídos sem o código e os testes na branch.

## Licença

O `package.json` define `"license": "UNLICENSED"` e `"private": true`. Não há arquivo `LICENSE`.

Uma licença de código aberto ainda não foi escolhida. Até que uma seja adicionada, este repositório não está licenciado para reúso, redistribuição ou incorporação em outros projetos.
