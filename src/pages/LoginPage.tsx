import { useState, type FormEvent } from 'react'
import { entrar } from '../api.ts'
import type { Usuario } from '../api.ts'
import { useIdioma } from '../i18n/useIdioma.ts'
import './SignupPage.css'

type LoginPageProps = {
  aviso?: string
  onLogin: (usuario: Usuario) => void
  onIrParaCadastro: () => void
  onEsqueciSenha: () => void
}

function LoginPage({ aviso, onLogin, onIrParaCadastro, onEsqueciSenha }: LoginPageProps) {
  const { t } = useIdioma()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [enviando, setEnviando] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (email.trim() === '' || password === '') {
      setError(t('Preencha e-mail e senha.'))
      return
    }

    setError('')
    setEnviando(true)
    try {
      onLogin(await entrar(email, password))
    } catch (erro) {
      setError(erro instanceof Error ? erro.message : t('Não consegui entrar.'))
    } finally {
      setEnviando(false)
    }
  }

  return (
    <section className="signup">
      <form className="signup-card" onSubmit={handleSubmit}>
        <h1 className="signup-title">{t('Entrar')}</h1>
        <p className="signup-text">
          {aviso || t('Bom te ver de novo. Entre para ver a sua lista e a sua contracena.')}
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

        <label className="signup-label">
          {t('Senha')}
          <input
            className="signup-input"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
          />
        </label>

        <button type="button" className="signup-esqueci" onClick={onEsqueciSenha}>
          {t('Esqueci minha senha')}
        </button>

        {error !== '' && <p className="signup-error">{error}</p>}

        <button className="signup-submit" type="submit" disabled={enviando}>
          {enviando ? t('Entrando...') : t('Entrar')}
        </button>

        <p className="signup-switch">
          {t('Ainda não tem conta?')}{' '}
          <button type="button" onClick={onIrParaCadastro}>
            {t('Criar conta')}
          </button>
        </p>
      </form>
    </section>
  )
}

export default LoginPage
