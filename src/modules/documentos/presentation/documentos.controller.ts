import 'multer';
import { Controller, FileTypeValidator, InternalServerErrorException, MaxFileSizeValidator, ParseFilePipe, Post, UnprocessableEntityException, UploadedFile, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { PDFParse } from 'pdf-parse';
import { ApiBody, ApiConsumes, ApiOperation } from '@nestjs/swagger';


@Controller('documentos')
export class DocumentosController {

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
        const pdf = new PDFParse({ data: arquivo.buffer });
        try {
            const resultado = await pdf.getText();

            if (!resultado.text.trim()) {
                throw new UnprocessableEntityException(
                    'O PDF não possui texto extraível'
                );
            }

            return {
                nomeArquivo: arquivo.originalname,
                paginas: resultado.total,
                texto: resultado.text
            }
        } catch (error) {
            console.error(error)
            throw new InternalServerErrorException('Não foi possível extrair arquivo')
        } finally {
            await pdf.destroy()
        }

    }


}
