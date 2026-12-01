import { ATUALIZADO_EM, DOCUMENTOS } from '../legal/config.ts'
import type { Documento } from '../legal/config.ts'
import Termos from '../legal/Termos.tsx'
import Privacidade from '../legal/Privacidade.tsx'
import Cookies from '../legal/Cookies.tsx'
import TermosEn from '../legal/en/Termos.tsx'
import PrivacidadeEn from '../legal/en/Privacidade.tsx'
import CookiesEn from '../legal/en/Cookies.tsx'
import TermosEs from '../legal/es/Termos.tsx'
import PrivacidadeEs from '../legal/es/Privacidade.tsx'
import CookiesEs from '../legal/es/Cookies.tsx'
import { LOCALE } from '../i18n/idioma.ts'
import type { Idioma } from '../i18n/idioma.ts'
import { useIdioma } from '../i18n/useIdioma.ts'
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

const TEXTOS: Record<Idioma, Record<Documento, () => React.JSX.Element>> = {
  pt: { termos: Termos, privacidade: Privacidade, cookies: Cookies },
  en: { termos: TermosEn, privacidade: PrivacidadeEn, cookies: CookiesEn },
  es: { termos: TermosEs, privacidade: PrivacidadeEs, cookies: CookiesEs },
}

function dataPorExtenso(data: string, idioma: Idioma) {
  return new Date(`${data}T12:00:00`).toLocaleDateString(LOCALE[idioma], { day: 'numeric', month: 'long', year: 'numeric' })
}

function LegalPage({ documento, onTrocar }: LegalPageProps) {
  const { t, idioma } = useIdioma()
  const Texto = TEXTOS[idioma][documento]

  return (
    <section className="legal">
      <nav className="legal-abas" aria-label={t('Documentos')}>
        {DOCUMENTOS.map((doc) => (
          <button
            key={doc.id}
            className={doc.id === documento ? 'legal-aba ativa' : 'legal-aba'}
            onClick={() => onTrocar(doc.id)}
            aria-current={doc.id === documento ? 'page' : undefined}
          >
            {t(doc.titulo)}
          </button>
        ))}
      </nav>

      <article className="legal-texto">
        <h1>{t(TITULOS[documento])}</h1>
        <p className="legal-data">{t('Atualizado em {data}', { data: dataPorExtenso(ATUALIZADO_EM, idioma) })}</p>
        <Texto />
      </article>
    </section>
  )
}

export default LegalPage
