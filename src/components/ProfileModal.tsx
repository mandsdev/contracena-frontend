import { useEffect, useState } from 'react'
import { buscarPerfil } from '../api.ts'
import type { PerfilPublico } from '../api.ts'
import type { Movie } from './MovieCard.tsx'
import ProfileView from './ProfileView.tsx'

type ProfileModalProps = {
  usuarioId: number
  pausado: boolean
  onClose: () => void
  onOpen: (movie: Movie) => void
  onConversar: (usuarioId: number) => void
}

function ProfileModal({ usuarioId, pausado, onClose, onOpen, onConversar }: ProfileModalProps) {
  const [resultado, setResultado] = useState<{ id: number; perfil: PerfilPublico | null; erro: string } | null>(null)
  const perfil = resultado?.id === usuarioId ? resultado.perfil : null
  const erro = resultado?.id === usuarioId ? resultado.erro : ''

  useEffect(() => {
    let atual = true
    buscarPerfil(usuarioId)
      .then((dados) => {
        if (atual) setResultado({ id: usuarioId, perfil: dados, erro: '' })
      })
      .catch((falha) => {
        const mensagem = falha instanceof Error ? falha.message : 'Não consegui abrir esse perfil.'
        if (atual) setResultado({ id: usuarioId, perfil: null, erro: mensagem })
      })
    return () => {
      atual = false
    }
  }, [usuarioId])

  useEffect(() => {
    if (pausado) return
    function aoApertarTecla(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', aoApertarTecla)
    return () => document.removeEventListener('keydown', aoApertarTecla)
  }, [onClose, pausado])

  useEffect(() => {
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = ''
    }
  }, [])

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="perfil-modal"
        role="dialog"
        aria-modal="true"
        aria-label={perfil ? `Perfil de ${perfil.nome}` : 'Perfil'}
        onClick={(e) => e.stopPropagation()}
      >
        <button className="modal-close" onClick={onClose} aria-label="Fechar">
          ×
        </button>

        {!perfil && !erro && <p className="perfil-modal-status">Carregando perfil...</p>}
        {erro && <p className="perfil-modal-status">{erro}</p>}

        {perfil && (
          <ProfileView perfil={perfil} onOpen={onOpen}>
            {perfil.match && (
              <button className="perfil-botao vermelho" onClick={() => onConversar(perfil.id)}>
                Conversar
              </button>
            )}
          </ProfileView>
        )}
      </div>
    </div>
  )
}

export default ProfileModal
