import { useState, type FormEvent } from 'react'
import { pedirNovaSenha } from '../api.ts'
import './SignupPage.css'

type EsqueciSenhaPageProps = {
  onVoltarParaLogin: () => void
}

function EsqueciSenhaPage({ onVoltarParaLogin }: EsqueciSenhaPageProps) {
  const [email, setEmail] = useState('')
  const [erro, setErro] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [enviado, setEnviado] = useState(false)

  async function enviar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!email.includes('@')) {
      setErro('Digite o e-mail da sua conta.')
      return
    }
    setErro('')
    setEnviando(true)
    try {
      await pedirNovaSenha(email)
      setEnviado(true)
    } catch {
      setErro('Não deu para enviar agora. Tenta de novo daqui a pouco?')
    } finally {
      setEnviando(false)
    }
  }

  return (
    <section className="signup">
      <form className="signup-card" onSubmit={enviar}>
        <h1 className="signup-title">Esqueceu a senha?</h1>

        {enviado ? (
          <>
            <p className="signup-text">
              Se existir uma conta com <strong>{email.trim()}</strong>, você vai receber um e-mail com um link para criar
              uma senha nova. Ele vale por 1 hora.
            </p>
            <p className="signup-text">Não chegou? Dá uma olhada no spam ou na aba de promoções.</p>
            <button className="signup-submit" type="button" onClick={onVoltarParaLogin}>
              Voltar para o login
            </button>
          </>
        ) : (
          <>
            <p className="signup-text">
              Acontece com todo mundo. Digite o e-mail da sua conta e a gente te manda um link para criar uma senha
              nova.
            </p>

            <label className="signup-label">
              E-mail
              <input
                className="signup-input"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="voce@email.com"
                autoComplete="email"
              />
            </label>

            {erro && <p className="signup-error">{erro}</p>}

            <button className="signup-submit" type="submit" disabled={enviando}>
              {enviando ? 'Enviando...' : 'Mandar link'}
            </button>

            <p className="signup-switch">
              Lembrou?{' '}
              <button type="button" onClick={onVoltarParaLogin}>
                Entrar
              </button>
            </p>
          </>
        )}
      </form>
    </section>
  )
}

export default EsqueciSenhaPage
