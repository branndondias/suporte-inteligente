import { Embedding } from "../types/embedding.type.js";

export const EMBEDDING_SERVICE = Symbol('EMBEDDING_SERVICE');

export interface EmbeddingServiceInterface {
    gerar(textos: string[]): Promise<Embedding[]>
}