import 'multer';
import {
    Controller, FileTypeValidator, MaxFileSizeValidator, ParseFilePipe, Post,
    UploadedFile, UseInterceptors
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBody, ApiConsumes, ApiOperation } from '@nestjs/swagger';
import { ProcessaDocumentoUseCase } from '../app/processa-documento.use-case.js';


@Controller('documentos')
export class DocumentosController {

    constructor(
        private readonly extraiTexto: ProcessaDocumentoUseCase
    ) { }

    @Post('extrair-texto')
    @UseInterceptors(FileInterceptor('arquivo'))
    @ApiOperation({ summary: 'Extrai o texto bruto de um arquivo PDF' })
    @ApiConsumes('multipart/form-data')
    @ApiBody({
        schema: {
            type: 'object',
            required: ['arquivo'],
            properties: {
                arquivo: {
                    type: 'string',
                    format: 'binary',
                    description: 'Arquivo PDF (máx. 5MB)',
                },
            },
        },
    })
    async extrairTexto(
        @UploadedFile(new ParseFilePipe({
            validators: [
                new MaxFileSizeValidator({ maxSize: 1024 * 1024 * 5 }),
                new FileTypeValidator({ fileType: 'application/pdf' })
            ]
        })) arquivo: Express.Multer.File
    ) {
        return await this.extraiTexto.executar(arquivo);
    }


}
