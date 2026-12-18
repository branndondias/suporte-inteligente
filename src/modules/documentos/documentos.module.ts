import { Module } from '@nestjs/common';
import { DocumentosController } from './presentation/documentos.controller.js';
import { PrismaModule } from '../../infrastructure/database/prisma/prisma.module.js';
import { PDF_SERVICE } from './domain/interfaces/pdf-service.interface.js';
import { PDFParceService } from './infra/pdf-parse.service.js';
import { ProcessaDocumentoUseCase } from './app/processa-documento.use-case.js';
import { DOCUMENTO_REPOSITORY } from './domain/interfaces/documento-repository.interface.js';
import { DocumentosPrismaRepository } from './infra/documentos-prisma.repository.js';


@Module({
  imports: [PrismaModule],
  providers: [
    { provide: PDF_SERVICE, useClass: PDFParceService },
    { provide: DOCUMENTO_REPOSITORY, useClass: DocumentosPrismaRepository },
    ProcessaDocumentoUseCase
  ],
  controllers: [DocumentosController]
})
export class DocumentosModule { }
