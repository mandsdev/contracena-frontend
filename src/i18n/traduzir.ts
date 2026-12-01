import { idiomaAtual } from './idioma.ts'
import type { Idioma } from './idioma.ts'
import { TRADUCOES } from './traducoes.ts'

export type Valores = Record<string, string | number>

export function traduzirTexto(texto: string, valores?: Valores, idioma: Idioma = idiomaAtual()) {
  let resultado = texto
  if (idioma !== 'pt') {
    const par = TRADUCOES[texto]
    if (par) resultado = idioma === 'en' ? par[0] : par[1]
  }
  if (valores) {
    for (const [nome, valor] of Object.entries(valores)) resultado = resultado.replaceAll(`{${nome}}`, String(valor))
  }
  return resultado
}
