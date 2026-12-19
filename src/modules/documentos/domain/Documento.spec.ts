import { Documento, TipoMimeDocumento } from "./Documento.js";

function gerarConteudos(text: string, chunkSize: number, overlap: number): string[] {
    const documento = Documento.novo(
        { nome: "manual.pdf", tipoMime: TipoMimeDocumento.PDF },
        { text, chunkSize, overlap },
    );

    return documento.obtemTrechos().map((trecho) => trecho.dados().conteudo);
}

describe("Documento", () => {
    it("deve gerar os trechos corretamente", () => {
        const texto = "Olá, bom dia, gostaria de pedir um café.";

        expect(gerarConteudos(texto, 20, 2)).toEqual([
            "Olá, bom dia, gostar",
            "aria de pedir um caf",
            "afé.",
        ]);
    });

    it("deve gerar um único trecho quando o texto tem um caractere", () => {
        expect(gerarConteudos("A", 1, 0)).toEqual(["A"]);
    });

    it("deve aplicar overlap entre os trechos", () => {
        expect(gerarConteudos("ab cd", 2, 1)).toEqual(["ab", "b ", " c", "cd"]);
        expect(gerarConteudos("ab cd", 3, 1)).toEqual(["ab ", " cd"]);
        expect(gerarConteudos("ab cd", 4, 1)).toEqual(["ab c", "cd"]);
        expect(gerarConteudos("ab cd", 5, 1)).toEqual(["ab cd"]);
        expect(gerarConteudos("ab cd", 6, 1)).toEqual(["ab cd"]);
    });

    it("deve numerar os trechos a partir do índice zero", () => {
        const documento = Documento.novo(
            { nome: "manual.pdf", tipoMime: TipoMimeDocumento.PDF },
            { text: "ab cd", chunkSize: 2, overlap: 1 },
        );

        expect(documento.obtemTrechos().map((trecho) => trecho.dados().indice)).toEqual([
            0, 1, 2, 3,
        ]);
    });

    it("deve rejeitar chunkSize que não é inteiro", () => {
        expect(() => gerarConteudos("ab cd", 1.5, 1)).toThrow(
            "O valor chunkSize deve ser um inteiro",
        );
    });

    it("deve rejeitar overlap que não é inteiro", () => {
        expect(() => gerarConteudos("ab cd", 1, 1.5)).toThrow(
            "O valor overlap deve ser um inteiro",
        );
    });

    it("deve rejeitar chunkSize menor ou igual a zero", () => {
        expect(() => gerarConteudos("ab cd", 0, 1)).toThrow(
            "O valor chunkSize deve ser maior que zero",
        );
    });

    it("deve rejeitar overlap negativo", () => {
        expect(() => gerarConteudos("ab cd", 2, -1)).toThrow(
            "O valor overlap não deve ser menor que zero",
        );
    });

    it("deve rejeitar overlap maior que chunkSize", () => {
        expect(() => gerarConteudos("ab cd", 1, 2)).toThrow(
            "OverLap deve ser menor que chunkSize",
        );
    });

    it("deve retornar lista vazia quando o texto está vazio", () => {
        expect(gerarConteudos("", 20, 2)).toEqual([]);
    });
});
