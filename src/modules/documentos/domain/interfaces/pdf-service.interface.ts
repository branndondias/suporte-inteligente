export const PDF_SERVICE = Symbol('PDF_SERVICE')
export interface PDFServiceInterface {
    extrairTexto(data: string | number[] | ArrayBuffer | Buffer<ArrayBufferLike>): Promise<{ paginas: number, texto: string }>
}