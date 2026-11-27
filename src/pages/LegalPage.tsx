import { ATUALIZADO_EM, DOCUMENTOS } from '../legal/config.ts'
import type { Documento } from '../legal/config.ts'
import Termos from '../legal/Termos.tsx'
import Privacidade from '../legal/Privacidade.tsx'
import Cookies from '../legal/Cookies.tsx'
import './LegalPage.css'

type LegalPageProps = {
  documento: Documento
  onTrocar: (documento: Documento) => void
}

const TITULOS: Record<Documento, string> = {
  termos: 'Termos de uso',
  privacidade: 'Política de privacidade',
  cookies: 'Política de cookies',
}

function LegalPage({ documento, onTrocar }: LegalPageProps) {
  return (
    <section className="legal">
      <nav className="legal-abas" aria-label="Documentos">
        {DOCUMENTOS.map((doc) => (
          <button
            key={doc.id}
            className={doc.id === documento ? 'legal-aba ativa' : 'legal-aba'}
            onClick={() => onTrocar(doc.id)}
            aria-current={doc.id === documento ? 'page' : undefined}
          >
            {doc.titulo}
          </button>
        ))}
      </nav>

      <article className="legal-texto">
        <h1>{TITULOS[documento]}</h1>
        <p className="legal-data">Atualizado em {ATUALIZADO_EM}</p>
        {documento === 'termos' && <Termos />}
        {documento === 'privacidade' && <Privacidade />}
        {documento === 'cookies' && <Cookies />}
      </article>
    </section>
  )
}

export default LegalPage
