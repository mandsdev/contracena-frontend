export const RESPONSAVEL = 'Amanda Ferreira'
export const EMAIL_DE_CONTATO = 'amandaafsoarees@gmail.com'
export const ATUALIZADO_EM = '2026-11-30'

export type Documento = 'termos' | 'privacidade' | 'cookies'

export const DOCUMENTOS: { id: Documento; titulo: string }[] = [
  { id: 'termos', titulo: 'Termos de uso' },
  { id: 'privacidade', titulo: 'Privacidade' },
  { id: 'cookies', titulo: 'Cookies' },
]

export function ehDocumento(valor: string | null): valor is Documento {
  return valor === 'termos' || valor === 'privacidade' || valor === 'cookies'
}
