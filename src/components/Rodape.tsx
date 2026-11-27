import type { Documento } from '../legal/config.ts'

type RodapeProps = {
  onAbrirDocumento: (documento: Documento) => void
}

function Rodape({ onAbrirDocumento }: RodapeProps) {
  return (
    <footer className="footer">
      <div className="footer-marca">
        <span className="footer-logo">
          Contra<span className="main-title-red">cena</span>
        </span>
        <nav className="footer-links" aria-label="Documentos">
          <button onClick={() => onAbrirDocumento('termos')}>Termos de uso</button>
          <button onClick={() => onAbrirDocumento('privacidade')}>Privacidade</button>
          <button onClick={() => onAbrirDocumento('cookies')}>Cookies</button>
        </nav>
      </div>
      <div className="footer-creditos">
        <a className="footer-tmdb" href="https://www.themoviedb.org" target="_blank" rel="noreferrer">
          <img src="/tmdb.svg" alt="The Movie Database (TMDB)" />
        </a>
        <p>
          Dados de filmes e séries:{' '}
          <a href="https://www.themoviedb.org" target="_blank" rel="noreferrer">
            TMDB
          </a>
          . Este produto usa a API do TMDB, mas não é endossado nem certificado pelo TMDB.
        </p>
        <p>
          Onde assistir:{' '}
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
