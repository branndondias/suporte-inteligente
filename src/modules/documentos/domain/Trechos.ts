export type NovoTrecho = {
    conteudo: string;
    indice: number;
}

export type DadosTrecho = NovoTrecho & {
    documentoId: string | null
};

export type TrechoReconstituido = {
    id: string;
    conteudo: string;
    indice: number;
    documentoId: string;
}

export type EstadoTrecho = {
    id: string | null;
    conteudo: string;
    indice: number;
    documentoId: string | null;
}


export class Trecho {
    private readonly id: string | null;
    private readonly conteudo: string;
    private readonly indice: number;
    private readonly documentoId: string | null;

    private constructor(estado: EstadoTrecho) {
        this.validaEstado(estado);

        this.id = estado.id;
        this.conteudo = estado.conteudo;
        this.documentoId = estado.documentoId;
        this.indice = estado.indice;
    }

    static novo(novo: NovoTrecho): Trecho {
        return new Trecho({
            ...novo,
            documentoId: null,
            id: null,
        });
    }

    static reconstituir(trecho: TrechoReconstituido) {
        return new Trecho({ ...trecho });
    }

    obtemId(): string | null {
        return this.id
    }

    dados(): DadosTrecho {
        return {
            conteudo: this.conteudo,
            indice: this.indice,
            documentoId: this.documentoId
        }
    }


    private validaEstado(estado: NovoTrecho) {
        if (!estado.conteudo.trim()) {
            throw new Error("O conteudo do trecho não pode ser vazio");
        }


        if (!Number.isInteger(estado.indice)) {
            throw new Error("O valor do indice deve ser um inteiro");
        }

        if (estado.indice < 0) {
            throw new Error("O valor do indice deve ser maior ou igual a zero");
        }
    }



}