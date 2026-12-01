import { useEffect, useRef, useState } from 'react'
import type { Usuario } from '../api.ts'
import Avatar from './Avatar.tsx'
import SeletorDeIdioma from '../i18n/SeletorDeIdioma.tsx'
import BotaoDeTema from '../tema/BotaoDeTema.tsx'
import type { Documento } from '../legal/config.ts'
import { useIdioma } from '../i18n/useIdioma.ts'

export type Page = 'catalogo' | 'cadastro' | 'login' | 'contracena' | 'chat' | 'perfil' | 'sessoes' | 'sala' | 'esqueci' | 'redefinir' | 'moderacao' | Documento

type NavbarProps = {
  page: Page
  onNavigate: (page: Page) => void
  usuario: Usuario | null
  onSair: () => void
  naoLidas?: number
}

function Navbar({ page, onNavigate, usuario, onSair, naoLidas = 0 }: NavbarProps) {
  const { t } = useIdioma()
  const [menuAberto, setMenuAberto] = useState(false)
  const [paginaDoMenu, setPaginaDoMenu] = useState(page)
  const navRef = useRef<HTMLElement>(null)

  if (paginaDoMenu !== page) {
    setPaginaDoMenu(page)
    setMenuAberto(false)
  }

  useEffect(() => {
    if (!menuAberto) return
    function aoApertarTecla(e: KeyboardEvent) {
      if (e.key === 'Escape') setMenuAberto(false)
    }
    function aoClicarFora(e: PointerEvent) {
      if (navRef.current && !navRef.current.contains(e.target as Node)) setMenuAberto(false)
    }
    document.addEventListener('keydown', aoApertarTecla)
    document.addEventListener('pointerdown', aoClicarFora)
    return () => {
      document.removeEventListener('keydown', aoApertarTecla)
      document.removeEventListener('pointerdown', aoClicarFora)
    }
  }, [menuAberto])

  function ir(destino: Page) {
    setMenuAberto(false)
    onNavigate(destino)
  }

  function classe(alvo: Page, base = 'navbar-link') {
    return page === alvo ? `${base} active` : base
  }

  return (
    <nav className="navbar" ref={navRef}>
      <button className="navbar-logo" onClick={() => ir('catalogo')}>
        Contracena
      </button>

      <button
        className={menuAberto ? 'navbar-menu-botao aberto' : 'navbar-menu-botao'}
        onClick={() => setMenuAberto((aberto) => !aberto)}
        aria-expanded={menuAberto}
        aria-controls="menu-principal"
      >
        <span className="navbar-menu-icone" aria-hidden="true">
          <span />
          <span />
          <span />
        </span>
        {menuAberto ? t('Fechar') : t('Menu')}
        {naoLidas > 0 && !menuAberto && (
          <span className="navbar-contador" aria-label={t('{n} mensagens novas', { n: naoLidas })}>
            {naoLidas > 9 ? '9+' : naoLidas}
          </span>
        )}
      </button>

      <div id="menu-principal" className={menuAberto ? 'navbar-links aberto' : 'navbar-links'}>
        <button className={classe('catalogo')} onClick={() => ir('catalogo')}>
          {t('Início')}
        </button>

        {usuario ? (
          <>
            <button className={classe('contracena')} onClick={() => ir('contracena')}>
              {t('Sua contracena')}
            </button>
            <button className={classe('chat')} onClick={() => ir('chat')}>
              {t('Conversas')}
              {naoLidas > 0 && <span className="navbar-contador">{naoLidas > 9 ? '9+' : naoLidas}</span>}
            </button>
            <button
              className={page === 'sessoes' || page === 'sala' ? 'navbar-link active' : 'navbar-link'}
              onClick={() => ir('sessoes')}
            >
              {t('Assistir junto')}
            </button>
            <button className={classe('perfil', 'navbar-link navbar-perfil')} onClick={() => ir('perfil')}>
              <Avatar nome={usuario.nome} fotoUrl={usuario.fotoUrl} tamanho={24} />
              {t('Perfil')}
            </button>
            {usuario.admin && (
              <button className={classe('moderacao')} onClick={() => ir('moderacao')}>
                {t('Moderação')}
              </button>
            )}
            <button
              className="navbar-link"
              onClick={() => {
                setMenuAberto(false)
                onSair()
              }}
            >
              {t('Sair')}
            </button>
          </>
        ) : (
          <>
            <button className={classe('login')} onClick={() => ir('login')}>
              {t('Entrar')}
            </button>
            <button className={classe('cadastro', 'navbar-button')} onClick={() => ir('cadastro')}>
              {t('Criar conta')}
            </button>
          </>
        )}
        <div className="navbar-preferencias">
          <SeletorDeIdioma />
          <BotaoDeTema />
        </div>
      </div>
    </nav>
  )
}

export default Navbar
