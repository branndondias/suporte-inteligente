import { PDFParse } from "pdf-parse";
import { PDFServiceInterface } from "../domain/interfaces/pdf-service.interface.js";
import { InternalServerErrorException, UnprocessableEntityException } from "@nestjs/common";


export class PDFParceService implements PDFServiceInterface {

    async extrairTexto(data: string | number[] | ArrayBuffer | Buffer<ArrayBufferLike>): Promise<{ paginas: number; texto: string; }> {
        const pdf = new PDFParse({ data });
        try {
            const resultado = await pdf.getText();

            if (!resultado.text.trim()) {
                throw new UnprocessableEntityException(
                    'O PDF não possui extrair o texto'
                );
            }

            return {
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