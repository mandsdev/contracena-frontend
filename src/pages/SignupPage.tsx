import { useState, type FormEvent } from 'react'
import { cadastrar } from '../api.ts'
import type { Usuario } from '../api.ts'
import './SignupPage.css'

type SignupPageProps = {
  genres: string[]
  onCadastro: (usuario: Usuario) => void
  onIrParaLogin: () => void
}

function SignupPage({ genres: opcoes, onCadastro, onIrParaLogin }: SignupPageProps) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [genres, setGenres] = useState<string[]>([])

  const [error, setError] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [aceitou, setAceitou] = useState(false)

  function toggleGenre(genre: string) {
    if (genres.includes(genre)) {
      setGenres(genres.filter((g) => g !== genre))
    } else {
      setGenres([...genres, genre])
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (name.trim() === '' || email.trim() === '' || password === '') {
      setError('Preencha nome, e-mail e senha.')
      return
    }
    if (!email.includes('@') || !email.includes('.')) {
      setError('Digite um e-mail válido.')
      return
    }
    if (password.length < 8) {
      setError('A senha precisa ter pelo menos 8 caracteres.')
      return
    }
    if (password !== confirmPassword) {
      setError('As senhas não são iguais.')
      return
    }
    if (genres.length === 0) {
      setError('Escolha pelo menos um gênero favorito.')
      return
    }
    if (!aceitou) {
      setError('Para criar a conta, confirme que tem 18 anos ou mais e que aceita os termos.')
      return
    }

    setError('')
    setEnviando(true)
    try {
      const usuario = await cadastrar({ nome: name, email, senha: password, generos: genres, aceitouTermos: aceitou })
      onCadastro(usuario)
    } catch (erro) {
      setError(erro instanceof Error ? erro.message : 'Não consegui criar a conta.')
    } finally {
      setEnviando(false)
    }
  }

  return (
    <section className="signup">
      <form className="signup-card" onSubmit={handleSubmit}>
        <h1 className="signup-title">Criar conta</h1>
        <p className="signup-text">
          Conte o que você gosta e o Contracena vai encontrar filmes, séries e pessoas com o seu gosto.
        </p>

        <label className="signup-label">
          Nome
          <input
            className="signup-input"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Como você quer ser chamada?"
            autoComplete="name"
          />
        </label>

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

        <label className="signup-label">
          Senha
          <input
            className="signup-input"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Mínimo de 8 caracteres"
            autoComplete="new-password"
          />
        </label>

        <label className="signup-label">
          Confirmar senha
          <input
            className="signup-input"
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            autoComplete="new-password"
          />
        </label>

        <p className="signup-label">Gêneros favoritos</p>
        <div className="genre-list">
          {opcoes.map((genre) => (
            <button
              key={genre}
              type="button"
              className={genres.includes(genre) ? 'genre-chip selected' : 'genre-chip'}
              onClick={() => toggleGenre(genre)}
            >
              {genre}
            </button>
          ))}
        </div>

        <label className="signup-aceite">
          <input type="checkbox" checked={aceitou} onChange={(e) => setAceitou(e.target.checked)} />
          <span>
            Tenho 18 anos ou mais e li e aceito os{' '}
            <a href="/?pagina=termos" target="_blank" rel="noreferrer">
              Termos de uso
            </a>{' '}
            e a{' '}
            <a href="/?pagina=privacidade" target="_blank" rel="noreferrer">
              Política de privacidade
            </a>
            .
          </span>
        </label>

        {error !== '' && <p className="signup-error">{error}</p>}

        <button className="signup-submit" type="submit" disabled={enviando}>
          {enviando ? 'Criando conta...' : 'Criar conta'}
        </button>

        <p className="signup-switch">
          Já tem conta?{' '}
          <button type="button" onClick={onIrParaLogin}>
            Entrar
          </button>
        </p>
      </form>
    </section>
  )
}

export default SignupPage
