import { Documento } from "./Documento.js"

describe('Documentos', () => {
    it('Deve gerar o chuks corretamente', () => {
        const texto = 'Olá, bom dia, gostaria de pedir um café.'

        // expect(Documento.chunkText(texto, 20, 2)).toEqual(['Olá, bom dia, gostar', 'aria de pedir um caf', 'afé.'])

        // expect(Documento.chunkText('A', 1, 0)).toEqual(['A']);
        // expect(Documento.chunkText("ab cd", 2, 1)).toEqual(['ab', 'b ', ' c', 'cd'])
        // expect(Documento.chunkText("ab cd", 3, 1)).toEqual(['ab ', ' cd'])
        // expect(Documento.chunkText("ab cd", 4, 1)).toEqual(['ab c', 'cd'])
        // expect(Documento.chunkText("ab cd", 5, 1)).toEqual(['ab cd'])
        // expect(Documento.chunkText("ab cd", 6, 1)).toEqual(['ab cd'])


        // expect(() => Documento.chunkText("ab cd", 1.5, 1)).toThrow("O valor chunkSize deve ser um inteiro")
        // expect(() => Documento.chunkText("ab cd", 1, 1.5)).toThrow("O valor overlap deve ser um inteiro")

        // expect(() => Documento.chunkText("ab cd", 0, 1)).toThrow("O valor chunkSize deve ser maior que zero")

        // expect(() => Documento.chunkText("ab cd", 2, -1)).toThrow("O valor overlap não deve ser menor que zero")
        // expect(() => Documento.chunkText("ab cd", 1, 2)).toThrow("OverLap deve ser menor que chunkSize")



        // expect(Documento.chunkText("", 20, 2)).toEqual([])

    })
})
