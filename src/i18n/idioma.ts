export type Idioma = 'pt' | 'en' | 'es'

export const IDIOMAS: { codigo: Idioma; sigla: string; nome: string }[] = [
  { codigo: 'pt', sigla: 'PT', nome: 'Português' },
  { codigo: 'en', sigla: 'EN', nome: 'English' },
  { codigo: 'es', sigla: 'ES', nome: 'Español' },
]

const CHAVE = 'contracena-idioma'
const ATRIBUTO_LANG: Record<Idioma, string> = { pt: 'pt-BR', en: 'en', es: 'es' }
export const LOCALE: Record<Idioma, string> = { pt: 'pt-BR', en: 'en-US', es: 'es-MX' }

function ehIdioma(valor: unknown): valor is Idioma {
  return valor === 'pt' || valor === 'en' || valor === 'es'
}

function idiomaInicial(): Idioma {
  try {
    const salvo = localStorage.getItem(CHAVE)
    if (ehIdioma(salvo)) return salvo
  } catch {
  }
  for (const preferido of navigator.languages ?? [navigator.language]) {
    const codigo = preferido.slice(0, 2).toLowerCase()
    if (ehIdioma(codigo)) return codigo
  }
  return 'pt'
}

let atual: Idioma = idiomaInicial()
document.documentElement.lang = ATRIBUTO_LANG[atual]

export function idiomaAtual() {
  return atual
}

export function guardarIdioma(idioma: Idioma) {
  atual = idioma
  document.documentElement.lang = ATRIBUTO_LANG[idioma]
  try {
    localStorage.setItem(CHAVE, idioma)
  } catch {
  }
}
