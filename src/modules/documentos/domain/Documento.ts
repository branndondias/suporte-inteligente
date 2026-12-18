import { Trecho } from "./Trechos.js";

export enum TipoMimeDocumento {
    PDF = 'PDF'
}

export enum StatusDocumento {
    PENDENTE = 'PENDENTE',
    PROCESSANDO = 'PROCESSANDO',
    CONCLUIDO = 'CONCLUIDO',
    FALHOU = 'FALHOU',
}

export type DadosDocumento = {
    nome: string;
    tipoMime: TipoMimeDocumento;
    status: StatusDocumento;
    criadoEm: Date;
    alteradoEm: Date;
}

export type NovoDocumento = {
    nome: string, tipoMime: TipoMimeDocumento
}

export type ConfigGeraTrechos = {
    text: string,
    chunkSize: number,
    overlap: number
}

export type EstadoDocumento = {
    id: string | null;
    nome: string;
    tipoMime: TipoMimeDocumento;
    status: StatusDocumento;
    criadoEm: Date;
    alteradoEm: Date;
    trechos: Trecho[];
}

export class Documento {

    private readonly id: string | null;
    private readonly nome: string;
    private readonly tipoMime: TipoMimeDocumento;
    private status: StatusDocumento;
    private readonly criadoEm: Date;
    private alteradoEm: Date;
    private readonly texto: string;
    private readonly chunkSize: number;
    private readonly overlap: number
    private trechos: Trecho[]

    private constructor(estado: EstadoDocumento, config?: ConfigGeraTrechos) {
        this.id = estado.id;
        this.nome = estado.nome;
        this.tipoMime = estado.tipoMime;
        this.status = estado.status;
        this.criadoEm = estado.criadoEm;
        this.alteradoEm = estado.alteradoEm;
        this.trechos = estado.trechos;

        if (config) {
            this.gerarTrechos(config);
        }

    }

    static novo(novo: NovoDocumento, config: ConfigGeraTrechos): Documento {
        return new Documento({
            id: null,
            nome: novo.nome,
            status: StatusDocumento.PENDENTE,
            tipoMime: novo.tipoMime,
            criadoEm: new Date(),
            alteradoEm: new Date(),
            trechos: []
        },
            config
        );
    }

    static reconstituir(estado: EstadoDocumento): Documento {
        return new Documento({ ...estado });
    }

    private gerarTrechos(config: ConfigGeraTrechos): void {

        if (!config.text?.length) return;

        if (!Number.isInteger(config.chunkSize)) {
            throw new Error("O valor chunkSize deve ser um inteiro");
        }

        if (!Number.isInteger(config.overlap)) {
            throw new Error("O valor overlap deve ser um inteiro");
        }

        if (config.chunkSize < 1) {
            throw new Error("O valor chunkSize deve ser maior que zero");
        }

        if (config.overlap < 0) {
            throw new Error("O valor overlap não deve ser menor que zero");
        }

        if (config.overlap > config.chunkSize) {
            throw new Error("OverLap deve ser menor que chunkSize");
        }

        if (config.text.length === 1) {
            this.trechos.push(Trecho.novo({
                conteudo: config.text,
                indice: 0
            }));
            return;
        }

        let inicio = 0;
        let fim = config.chunkSize;
        let indice = 0

        while (inicio < config.text.length - 1) {
            const conteudo = config.text.slice(inicio, fim);

            this.trechos.push(Trecho.novo({
                conteudo,
                indice
            }));

            inicio = fim - config.overlap;
            fim += config.chunkSize - config.overlap;
            indice++;
        }
    }

    obtemTrechos(): Trecho[] {
        return this.trechos;
    }

    obtemId(): string | null {
        return this.id;
    }



    dados(): DadosDocumento {
        return {
            nome: this.nome,
            tipoMime: this.tipoMime,
            status: this.status,
            criadoEm: this.criadoEm,
            alteradoEm: this.alteradoEm
        }
    }


}