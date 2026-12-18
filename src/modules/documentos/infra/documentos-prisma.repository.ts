
import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../../infrastructure/database/prisma/prisma.service.js";
import { parseTiposEnum } from "../../../shared/utils/util.js";
import { Documento, TipoMimeDocumento, StatusDocumento } from "../domain/Documento.js";
import { DocumentoRespositoryInterface } from "../domain/interfaces/documento-repository.interface.js";
import { Trecho } from "../domain/Trechos.js";

@Injectable()
export class DocumentosPrismaRepository implements DocumentoRespositoryInterface {

    constructor(
        private readonly db: PrismaService
    ) { }

    async criar(doc: Documento): Promise<Documento> {
        const registro = await this.db.documento.create({
            data: {
                ...doc.dados(),
                trechos: {
                    create: doc.obtemTrechos().map(t => ({
                        conteudo: t.dados().conteudo,
                        indice: 0
                    }))
                }
            },
            include: {
                trechos: true
            }
        })

        return Documento.reconstituir({
            ...registro,
            tipoMime: parseTiposEnum(registro.tipoMime.toString(), TipoMimeDocumento),
            status: parseTiposEnum(registro.status.toString(), StatusDocumento),
            trechos: registro.trechos.map(t => Trecho.reconstituir({ ...t }))
        })
    }


}