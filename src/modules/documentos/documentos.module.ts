import { Module } from '@nestjs/common';
import { DocumentosController } from './presentation/documentos.controller.js';


@Module({
  controllers: [DocumentosController]
})
export class DocumentosModule { }
