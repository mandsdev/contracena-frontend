import { useCallback, useMemo, useState, type ReactNode } from 'react'
import { ContextoDoIdioma } from './contexto.ts'
import { guardarIdioma, idiomaAtual } from './idioma.ts'
import type { Idioma } from './idioma.ts'
import { traduzirTexto } from './traduzir.ts'
import type { Valores } from './traduzir.ts'

function IdiomaProvider({ children }: { children: ReactNode }) {
  const [idioma, setIdioma] = useState<Idioma>(idiomaAtual)

  const mudarIdioma = useCallback((novo: Idioma) => {
    guardarIdioma(novo)
    setIdioma(novo)
  }, [])

  const valor = useMemo(
    () => ({
      idioma,
      mudarIdioma,
      t: (texto: string, valores?: Valores) => traduzirTexto(texto, valores, idioma),
    }),
    [idioma, mudarIdioma],
  )

  return <ContextoDoIdioma.Provider value={valor}>{children}</ContextoDoIdioma.Provider>
}

export default IdiomaProvider
