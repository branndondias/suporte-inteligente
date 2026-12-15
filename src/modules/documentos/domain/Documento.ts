export class Documento {
    static chunkText(
        text: string,
        chunkSize: number,
        overlap: number
    ): string[] {
        const chunks: string[] = [];

        if (!text?.length) return chunks;

        if (text.length === 1) {
            chunks.push(text);
            return chunks;
        }

        if (!Number.isInteger(chunkSize)) {
            throw new Error("O valor chunkSize deve ser um inteiro");
        }

        if (!Number.isInteger(overlap)) {
            throw new Error("O valor overlap deve ser um inteiro");
        }

        if (chunkSize < 1) {
            throw new Error("O valor chunkSize deve ser maior que zero");
        }

        if (overlap < 0) {
            throw new Error("O valor overlap não deve ser menor que zero");
        }

        if (overlap > chunkSize) {
            throw new Error("OverLap deve ser menor que chunkSize");
        }

        let inicio = 0;
        let fim = chunkSize;

        while (inicio < text.length - 1) {

            chunks.push(text.slice(inicio, fim));

            inicio = fim - overlap;
            fim += chunkSize - overlap
        }


        return chunks;
    }
}