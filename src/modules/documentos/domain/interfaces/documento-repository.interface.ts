import { Documento } from "../Documento.js";

export const DOCUMENTO_REPOSITORY = Symbol('DOCUMENTO_REPOSITORY');

export interface DocumentoRespositoryInterface {
    criar(doc: Documento): Promise<Documento>
}