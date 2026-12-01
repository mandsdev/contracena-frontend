import { useEffect, useState } from 'react'
import { ouvirTempoReal } from '../api.ts'
import type { Sala, Usuario } from '../api.ts'
import Avatar from './Avatar.tsx'
import { useIdioma } from '../i18n/useIdioma.ts'

type AvisoDeSessaoProps = {
  usuario: Usuario
  salaAtual: string | null
  onAbrir: (salaId: string) => void
}

function AvisoDeSessao({ usuario, salaAtual, onAbrir }: AvisoDeSessaoProps) {
  const { t } = useIdioma()
  const [sala, setSala] = useState<Sala | null>(null)

  useEffect(() => {
    return ouvirTempoReal((aviso) => {
      if (aviso.tipo === 'sala:nova' && aviso.sala.dono.id !== usuario.id) setSala(aviso.sala)
      if (aviso.tipo === 'sala:encerrada') setSala((atual) => (atual?.id === aviso.sala ? null : atual))
    })
  }, [usuario.id])

  useEffect(() => {
    if (!sala) return
    const sumir = setTimeout(() => setSala(null), 15000)
    return () => clearTimeout(sumir)
  }, [sala])

  if (!sala || sala.id === salaAtual) return null

  return (
    <div className="aviso-sessao" role="status">
      <Avatar nome={sala.dono.nome} fotoUrl={sala.dono.fotoUrl} tamanho={40} />
      <div className="aviso-sessao-texto">
        <p className="aviso-sessao-quem">
          {t('{nome} está assistindo', { nome: sala.dono.nome.replace(' (teste)', '').split(' ')[0] })}
        </p>
        <p className="aviso-sessao-titulo">{sala.titulo}</p>
      </div>
      <button
        className="perfil-botao vermelho"
        onClick={() => {
          onAbrir(sala.id)
          setSala(null)
        }}
      >
        {t('Entrar')}
      </button>
      <button className="aviso-sessao-fechar" onClick={() => setSala(null)} aria-label={t('Fechar aviso')}>
        ×
      </button>
    </div>
  )
}

export default AvisoDeSessao
