import { useContext } from 'react'
import { ContextoDoIdioma } from './contexto.ts'

export function useIdioma() {
  const valor = useContext(ContextoDoIdioma)
  if (!valor) throw new Error('useIdioma precisa estar dentro do IdiomaProvider')
  return valor
}
