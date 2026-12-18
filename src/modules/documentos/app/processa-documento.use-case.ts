
import { Inject, Injectable } from "@nestjs/common";
import { PDF_SERVICE, type PDFServiceInterface } from "../domain/interfaces/pdf-service.interface.js";
import { Documento, TipoMimeDocumento } from "../domain/Documento.js";
import { DOCUMENTO_REPOSITORY, type DocumentoRespositoryInterface } from "../domain/interfaces/documento-repository.interface.js";


@Injectable()
export class ProcessaDocumentoUseCase {

    constructor(
        @Inject(PDF_SERVICE)
        private readonly pdfService: PDFServiceInterface,
        @Inject(DOCUMENTO_REPOSITORY)
        private readonly repoDocumento: DocumentoRespositoryInterface
    ) { }

    async executar(arquivo: Express.Multer.File) {
        const extracao = await this.pdfService.extrairTexto(arquivo.buffer);

        const novoDoc = Documento.novo({
            nome: arquivo.originalname,
            tipoMime: TipoMimeDocumento.PDF
        }, {
            text: extracao.texto,
            chunkSize: 100,
            overlap: 20
        });

        const doc = await this.repoDocumento.criar(novoDoc);

        return {
            nomeArquivo: arquivo.originalname,
            totalPaginas: extracao.paginas,
            totalChunks: doc.obtemTrechos().length,
            chunks: doc.obtemTrechos()
        }
    }
}