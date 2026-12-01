import { useEffect, useState } from 'react'
import { buscarPessoas } from '../api.ts'
import type { PessoaEncontrada } from '../api.ts'
import Avatar from './Avatar.tsx'
import { useIdioma } from '../i18n/useIdioma.ts'

type BuscaDePessoasProps = {
  onVerPerfil: (usuarioId: number) => void
}

function BuscaDePessoas({ onVerPerfil }: BuscaDePessoasProps) {
  const { t } = useIdioma()
  const [termo, setTermo] = useState('')
  const [resultado, setResultado] = useState<{ termo: string; pessoas: PessoaEncontrada[] } | null>(null)

  const limpo = termo.trim()

  useEffect(() => {
    if (limpo.replace('@', '').length < 2) return
    let atual = true
    const espera = setTimeout(() => {
      buscarPessoas(limpo)
        .then((pessoas) => {
          if (atual) setResultado({ termo: limpo, pessoas })
        })
        .catch(() => {
          if (atual) setResultado({ termo: limpo, pessoas: [] })
        })
    }, 300)
    return () => {
      atual = false
      clearTimeout(espera)
    }
  }, [limpo])

  const buscando = limpo.replace('@', '').length >= 2
  const pessoas = buscando && resultado?.termo === limpo ? resultado.pessoas : null

  return (
    <div className="busca-pessoas">
      <label className="signup-label">
        {t('Buscar pessoas')}
        <input
          className="signup-input"
          type="search"
          value={termo}
          onChange={(e) => setTermo(e.target.value)}
          placeholder={t('@usuario ou nome')}
          autoCapitalize="none"
          spellCheck={false}
        />
      </label>
      {buscando && pessoas === null && <p className="busca-pessoas-aviso">{t('Procurando...')}</p>}
      {pessoas !== null && pessoas.length === 0 && (
        <p className="busca-pessoas-aviso">{t('Ninguém encontrado com esse nome.')}</p>
      )}
      {pessoas !== null && pessoas.length > 0 && (
        <ul className="busca-pessoas-lista">
          {pessoas.map((pessoa) => (
            <li key={pessoa.id}>
              <button className="busca-pessoas-item" onClick={() => onVerPerfil(pessoa.id)}>
                <Avatar nome={pessoa.nome} fotoUrl={pessoa.fotoUrl} tamanho={40} />
                <span className="busca-pessoas-texto">
                  <span className="busca-pessoas-nome">{pessoa.nome.replace(' (teste)', '')}</span>
                  {pessoa.usuario && <span className="busca-pessoas-usuario">@{pessoa.usuario}</span>}
                </span>
                {pessoa.match && <span className="busca-pessoas-match">{t('match')}</span>}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export default BuscaDePessoas
