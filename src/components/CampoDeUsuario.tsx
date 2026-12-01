import { useEffect, useState } from 'react'
import { limparNomeDeUsuario, verificarNomeDeUsuario } from '../api.ts'
import { useIdioma } from '../i18n/useIdioma.ts'

type CampoDeUsuarioProps = {
  valor: string
  onChange: (valor: string) => void
  valorOriginal?: string | null
}

type Situacao = { tipo: 'vazio' | 'verificando' | 'livre' | 'ocupado'; motivo?: string }

function CampoDeUsuario({ valor, onChange, valorOriginal }: CampoDeUsuarioProps) {
  const { t } = useIdioma()
  const [situacao, setSituacao] = useState<Situacao>({ tipo: 'vazio' })

  useEffect(() => {
    if (valor.length < 3 || valor === valorOriginal) {
      setSituacao({ tipo: 'vazio' })
      return
    }
    setSituacao({ tipo: 'verificando' })
    let atual = true
    const espera = setTimeout(() => {
      verificarNomeDeUsuario(valor)
        .then((resposta) => {
          if (!atual) return
          setSituacao(
            resposta.disponivel ? { tipo: 'livre' } : { tipo: 'ocupado', motivo: resposta.motivo ?? undefined },
          )
        })
        .catch(() => {
          if (atual) setSituacao({ tipo: 'vazio' })
        })
    }, 400)
    return () => {
      atual = false
      clearTimeout(espera)
    }
  }, [valor, valorOriginal])

  return (
    <label className="signup-label">
      {t('Nome de usuário')}
      <span className="campo-usuario">
        <span className="campo-usuario-arroba">@</span>
        <input
          className="signup-input"
          value={valor}
          onChange={(e) => onChange(limparNomeDeUsuario(e.target.value))}
          placeholder={t('ex.: amanda.filmes')}
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          maxLength={20}
        />
      </span>
      {situacao.tipo === 'verificando' && <small className="campo-usuario-aviso">{t('Verificando...')}</small>}
      {situacao.tipo === 'livre' && (
        <small className="campo-usuario-aviso livre">{t('Disponível!')}</small>
      )}
      {situacao.tipo === 'ocupado' && (
        <small className="campo-usuario-aviso ocupado">{t(situacao.motivo ?? 'Esse nome de usuário já está em uso.')}</small>
      )}
    </label>
  )
}

export default CampoDeUsuario
