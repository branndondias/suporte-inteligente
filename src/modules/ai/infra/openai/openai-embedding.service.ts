import OpenAI from "openai";
import { Injectable } from "@nestjs/common";
import { EmbeddingServiceInterface } from "../../domain/interfaces/embedding-service.interface.js";
import { Embedding } from "../../domain/types/embedding.type.js";
import { ConfigService } from "@nestjs/config";


@Injectable()
export class OpenaiEmbeddingService implements EmbeddingServiceInterface {
    private readonly openai: OpenAI;
    private readonly model: string;

    constructor(private readonly config: ConfigService) {
        const apiKey = this.config.get<string>('OPENAI_API_KEY');

        if (!apiKey) {
            throw new Error('OPENAI_API_KEY não configurada')
        }

        this.openai = new OpenAI({ apiKey });

        this.model = this.config.get<string>("OPENAI_EMBEDDING_MODEL", "text-embedding-3-small");
    }

    async gerar(textos: string[]): Promise<Embedding[]> {

        if (!textos.length) {
            throw new Error("Lista vazia não permitida")
        }

        const resp = await this.openai.embeddings.create({
            model: this.model,
            input: textos,
            encoding_format: "float"
        });

        if (resp.data.length !== textos.length) {
            throw new Error("Quantidade de embedding não está completa")
        }

        const indices = new Set(resp.data.map(m => m.index));

        if (indices.size !== textos.length) {
            throw new Error("Duplicação de indices identificado")
        }

        const data = [...resp.data].sort((a, b) => a.index - b.index);

        if (data.some(d => d.index < 0 || d.index >= textos.length)) {
            throw new Error("Indice inválido encontrado no Embedding retornado")
        }

        const embs: Embedding[] = data.map(d => ({
            indice: d.index,
            vetor: d.embedding
        }));

        return embs;
    }

}