import { ConfigService } from '@nestjs/config';
import { OpenaiEmbeddingService } from './openai-embedding.service.js';

const createMock = vi.fn();

function createConfig(
  values: Record<string, string | undefined>,
): ConfigService {
  return {
    get: vi.fn((key: string, defaultValue?: string) => {
      const value = values[key];
      return value === undefined ? defaultValue : value;
    }),
  } as unknown as ConfigService;
}

function createService(
  values: Record<string, string | undefined> = {
    OPENAI_API_KEY: 'sk-test',
  },
): OpenaiEmbeddingService {
  const service = new OpenaiEmbeddingService(createConfig(values));

  (
    service as unknown as {
      openai: { embeddings: { create: typeof createMock } };
    }
  ).openai = {
    embeddings: { create: createMock },
  };

  return service;
}

describe('OpenaiEmbeddingService', () => {
  beforeEach(() => {
    createMock.mockReset();
  });

  describe('constructor', () => {
    it('deve lançar erro quando OPENAI_API_KEY não está configurada', () => {
      expect(() => createService({})).toThrow('OPENAI_API_KEY não configurada');
    });

    it('deve criar o serviço quando OPENAI_API_KEY está configurada', () => {
      expect(createService({ OPENAI_API_KEY: 'sk-test' })).toBeInstanceOf(
        OpenaiEmbeddingService,
      );
    });
  });

  describe('gerar', () => {
    it('deve lançar erro quando a lista de textos está vazia', async () => {
      const service = createService();

      await expect(service.gerar([])).rejects.toThrow(
        'Lista vazia não permitida',
      );
      expect(createMock).not.toHaveBeenCalled();
    });

    it('deve chamar a OpenAI com o modelo padrão e encoding float', async () => {
      const service = createService();
      createMock.mockResolvedValue({
        data: [{ index: 0, embedding: [0.1, 0.2] }],
      });

      await service.gerar(['olá']);

      expect(createMock).toHaveBeenCalledWith({
        model: 'text-embedding-3-small',
        input: ['olá'],
        encoding_format: 'float',
      });
    });

    it('deve usar o modelo definido em OPENAI_EMBEDDING_MODEL', async () => {
      const service = createService({
        OPENAI_API_KEY: 'sk-test',
        OPENAI_EMBEDDING_MODEL: 'text-embedding-3-large',
      });
      createMock.mockResolvedValue({
        data: [{ index: 0, embedding: [0.3] }],
      });

      await service.gerar(['texto']);

      expect(createMock).toHaveBeenCalledWith({
        model: 'text-embedding-3-large',
        input: ['texto'],
        encoding_format: 'float',
      });
    });

    it('deve devolver embeddings ordenados pelo índice', async () => {
      const service = createService();
      createMock.mockResolvedValue({
        data: [
          { index: 1, embedding: [0.4, 0.5] },
          { index: 0, embedding: [0.1, 0.2] },
        ],
      });

      await expect(service.gerar(['primeiro', 'segundo'])).resolves.toEqual([
        { indice: 0, vetor: [0.1, 0.2] },
        { indice: 1, vetor: [0.4, 0.5] },
      ]);
    });

    it('deve lançar erro quando a quantidade de embeddings é incompleta', async () => {
      const service = createService();
      createMock.mockResolvedValue({
        data: [{ index: 0, embedding: [0.1] }],
      });

      await expect(service.gerar(['a', 'b'])).rejects.toThrow(
        'Quantidade de embedding não está completa',
      );
    });

    it('deve lançar erro quando há índices duplicados', async () => {
      const service = createService();
      createMock.mockResolvedValue({
        data: [
          { index: 0, embedding: [0.1] },
          { index: 0, embedding: [0.2] },
        ],
      });

      await expect(service.gerar(['a', 'b'])).rejects.toThrow(
        'Duplicação de indices identificado',
      );
    });

    it('deve lançar erro quando um índice retornado é inválido', async () => {
      const service = createService();
      createMock.mockResolvedValue({
        data: [
          { index: 0, embedding: [0.1] },
          { index: 2, embedding: [0.2] },
        ],
      });

      await expect(service.gerar(['a', 'b'])).rejects.toThrow(
        'Indice inválido encontrado no Embedding retornado',
      );
    });
  });
});
