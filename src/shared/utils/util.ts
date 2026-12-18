export function parseTiposEnum<T extends Record<string, string>>(
  valor: string,
  tipoEnum: T,
): T[keyof T] {
  const valores = Object.values(tipoEnum) as Array<T[keyof T]>;

  const resultado = valores.find((v) => v === valor);

  if (resultado === undefined) {
    throw new Error(`Valor "${valor}" inválido. Valores permitidos: ${valores.join(', ')}`);
  }

  return resultado;
}

export function diaUtc(data: Date): number {
  return Date.UTC(data.getUTCFullYear(), data.getUTCMonth(), data.getUTCDate());
}
