import { useState, type FormEvent } from 'react'
import { pedirNovaSenha } from '../api.ts'
import { useIdioma } from '../i18n/useIdioma.ts'
import './SignupPage.css'

type EsqueciSenhaPageProps = {
  onVoltarParaLogin: () => void
}

function EsqueciSenhaPage({ onVoltarParaLogin }: EsqueciSenhaPageProps) {
  const { t } = useIdioma()
  const [email, setEmail] = useState('')
  const [erro, setErro] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [enviado, setEnviado] = useState(false)

  async function enviar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!email.includes('@')) {
      setErro(t('Digite o e-mail da sua conta.'))
      return
    }
    setErro('')
    setEnviando(true)
    try {
      await pedirNovaSenha(email)
      setEnviado(true)
    } catch {
      setErro(t('Não deu para enviar agora. Tenta de novo daqui a pouco?'))
    } finally {
      setEnviando(false)
    }
  }

  return (
    <section className="signup">
      <form className="signup-card" onSubmit={enviar}>
        <h1 className="signup-title">{t('Esqueceu a senha?')}</h1>

        {enviado ? (
          <>
            <p className="signup-text">
              {t('Se existir uma conta com')} <strong>{email.trim()}</strong>
              {t(', você vai receber um e-mail com um link para criar uma senha nova. Ele vale por 1 hora.')}
            </p>
            <p className="signup-text">{t('Não chegou? Dá uma olhada no spam ou na aba de promoções.')}</p>
            <button className="signup-submit" type="button" onClick={onVoltarParaLogin}>
              {t('Voltar para o login')}
            </button>
          </>
        ) : (
          <>
            <p className="signup-text">
              {t('Acontece com todo mundo. Digite o e-mail da sua conta e a gente te manda um link para criar uma senha nova.')}
            </p>

            <label className="signup-label">
              {t('E-mail')}
              <input
                className="signup-input"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={t('nome@exemplo.com')}
                autoComplete="email"
              />
            </label>

            {erro && <p className="signup-error">{erro}</p>}

            <button className="signup-submit" type="submit" disabled={enviando}>
              {enviando ? t('Enviando...') : t('Mandar link')}
            </button>

            <p className="signup-switch">
              {t('Lembrou?')}{' '}
              <button type="button" onClick={onVoltarParaLogin}>
                {t('Entrar')}
              </button>
            </p>
          </>
        )}
      </form>
    </section>
  )
}

export default EsqueciSenhaPage
