
import { Inject, Injectable } from "@nestjs/common";
import { PDF_SERVICE, type PDFServiceInterface } from "../domain/interfaces/pdf-service.interface.js";
import { Documento } from "../domain/Documento.js";


@Injectable()
export class ExtraiTextoUseCase {

    constructor(
        @Inject(PDF_SERVICE)
        private readonly pdfService: PDFServiceInterface
    ) { }

    async execute(arquivo: Express.Multer.File) {
        const extracao = await this.pdfService.extrairTexto(arquivo.buffer)

        const chucks = Documento.chunkText(extracao.texto, 100, 20);

        return {
            nomeArquivo: arquivo.originalname,
            totalPaginas: extracao.paginas,
            totalChunks: chucks.length,
            chucks
        }
    }
}