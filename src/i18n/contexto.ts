import { createContext } from 'react'
import type { Idioma } from './idioma.ts'
import type { Valores } from './traduzir.ts'

export type ValorDoIdioma = {
  idioma: Idioma
  mudarIdioma: (idioma: Idioma) => void
  t: (texto: string, valores?: Valores) => string
}

export const ContextoDoIdioma = createContext<ValorDoIdioma | null>(null)
