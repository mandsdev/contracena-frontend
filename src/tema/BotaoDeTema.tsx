import { useState } from 'react'
import { useIdioma } from '../i18n/useIdioma.ts'
import { aplicarTema, temaAtual } from './tema.ts'

function BotaoDeTema() {
  const { t } = useIdioma()
  const [tema, setTema] = useState(temaAtual)
  const escuro = tema === 'escuro'

  function trocar() {
    const novo = escuro ? 'claro' : 'escuro'
    aplicarTema(novo)
    setTema(novo)
  }

  return (
    <button
      type="button"
      className="botao-tema"
      onClick={trocar}
      aria-pressed={escuro}
      aria-label={escuro ? t('Usar modo claro') : t('Usar modo noturno')}
    >
      <span className="botao-tema-icone" aria-hidden="true">
        {escuro ? '☀' : '☾'}
      </span>
      {escuro ? t('Modo claro') : t('Modo noturno')}
    </button>
  )
}

export default BotaoDeTema
