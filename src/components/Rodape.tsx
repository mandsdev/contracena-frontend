import type { Documento } from '../legal/config.ts'
import { useIdioma } from '../i18n/useIdioma.ts'

type RodapeProps = {
  onAbrirDocumento: (documento: Documento) => void
}

function Rodape({ onAbrirDocumento }: RodapeProps) {
  const { t } = useIdioma()
  return (
    <footer className="footer">
      <div className="footer-marca">
        <span className="footer-logo">
          Contra<span className="main-title-red">cena</span>
        </span>
        <nav className="footer-links" aria-label={t('Documentos')}>
          <button onClick={() => onAbrirDocumento('termos')}>{t('Termos de uso')}</button>
          <button onClick={() => onAbrirDocumento('privacidade')}>{t('Privacidade')}</button>
          <button onClick={() => onAbrirDocumento('cookies')}>Cookies</button>
        </nav>
      </div>
      <div className="footer-creditos">
        <a className="footer-tmdb" href="https://www.themoviedb.org" target="_blank" rel="noreferrer">
          <img src="/tmdb.svg" alt="The Movie Database (TMDB)" />
        </a>
        <p>
          {t('Dados de filmes e séries:')}{' '}
          <a href="https://www.themoviedb.org" target="_blank" rel="noreferrer">
            TMDB
          </a>
          . {t('Este produto usa a API do TMDB, mas não é endossado nem certificado pelo TMDB.')}
        </p>
        <p>
          {t('Onde assistir:')}{' '}
          <a href="https://www.justwatch.com" target="_blank" rel="noreferrer">
            JustWatch
          </a>
          .
        </p>
      </div>
    </footer>
  )
}

export default Rodape
