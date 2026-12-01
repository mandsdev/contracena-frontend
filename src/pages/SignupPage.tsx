import { useState, type FormEvent } from 'react'
import { cadastrar, dataMaximaPara18Anos } from '../api.ts'
import CampoDeUsuario from '../components/CampoDeUsuario.tsx'
import ForcaDaSenha, { AvisoDeConfirmacao, avaliarSenha } from '../components/ForcaDaSenha.tsx'
import type { Usuario } from '../api.ts'
import { nomeDoGenero } from '../i18n/generos.ts'
import { useIdioma } from '../i18n/useIdioma.ts'
import './SignupPage.css'

type SignupPageProps = {
  genres: string[]
  onCadastro: (usuario: Usuario) => void
  onIrParaLogin: () => void
}

function SignupPage({ genres: opcoes, onCadastro, onIrParaLogin }: SignupPageProps) {
  const { t, idioma } = useIdioma()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [genres, setGenres] = useState<string[]>([])
  const [mostrarSessoes, setMostrarSessoes] = useState(false)
  const [nomeDeUsuario, setNomeDeUsuario] = useState('')
  const [nascimento, setNascimento] = useState('')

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
      setError(t('Preencha nome, e-mail e senha.'))
      return
    }
    if (nomeDeUsuario.length < 3) {
      setError(t('Escolha um nome de usuário com pelo menos 3 caracteres.'))
      return
    }
    if (nascimento === '') {
      setError(t('Coloque sua data de nascimento.'))
      return
    }
    if (nascimento > dataMaximaPara18Anos()) {
      setError(t('O Contracena é só para maiores de 18 anos.'))
      return
    }
    if (!email.includes('@') || !email.includes('.')) {
      setError(t('Digite um e-mail válido.'))
      return
    }
    if (password.length < 8) {
      setError(t('A senha precisa ter pelo menos 8 caracteres.'))
      return
    }
    if (avaliarSenha(password).nivel === 'fraca') {
      setError(t('Essa senha está fraca. Siga as dicas embaixo do campo para deixá-la mais segura.'))
      return
    }
    if (password !== confirmPassword) {
      setError(t('As senhas não são iguais.'))
      return
    }
    if (genres.length === 0) {
      setError(t('Escolha pelo menos um gênero favorito.'))
      return
    }
    if (!aceitou) {
      setError(t('Para criar a conta, confirme que tem 18 anos ou mais e que aceita os termos.'))
      return
    }

    setError('')
    setEnviando(true)
    try {
      const usuario = await cadastrar({ nome: name, email, senha: password, generos: genres, aceitouTermos: aceitou, mostrarSessoes, usuario: nomeDeUsuario, nascimento })
      onCadastro(usuario)
    } catch (erro) {
      setError(erro instanceof Error ? erro.message : t('Não consegui criar a conta.'))
    } finally {
      setEnviando(false)
    }
  }

  return (
    <section className="signup">
      <form className="signup-card" onSubmit={handleSubmit}>
        <h1 className="signup-title">{t('Criar conta')}</h1>
        <p className="signup-text">
          {t('Conte o que você gosta e o Contracena vai encontrar filmes, séries e pessoas com o seu gosto.')}
        </p>

        <label className="signup-label">
          {t('Nome')}
          <input
            className="signup-input"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={t('Seu nome ou apelido')}
            autoComplete="name"
          />
        </label>

        <CampoDeUsuario valor={nomeDeUsuario} onChange={setNomeDeUsuario} />

        <label className="signup-label">
          {t('Data de nascimento')}
          <input
            className="signup-input"
            type="date"
            value={nascimento}
            onChange={(e) => setNascimento(e.target.value)}
            max={dataMaximaPara18Anos()}
            min="1900-01-01"
          />
        </label>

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
            placeholder={t('Crie uma senha forte')}
            autoComplete="new-password"
          />
          <ForcaDaSenha senha={password} />
        </label>

        <label className="signup-label">
          {t('Confirmar senha')}
          <input
            className="signup-input"
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder={t('Digite a senha de novo')}
            autoComplete="new-password"
          />
          <AvisoDeConfirmacao senha={password} confirmacao={confirmPassword} />
        </label>

        <p className="signup-label">{t('Gêneros favoritos')}</p>
        <div className="genre-list">
          {opcoes.map((genre) => (
            <button
              key={genre}
              type="button"
              className={genres.includes(genre) ? 'genre-chip selected' : 'genre-chip'}
              onClick={() => toggleGenre(genre)}
            >
              {nomeDoGenero(genre, idioma)}
            </button>
          ))}
        </div>

        <label className="signup-aceite">
          <input type="checkbox" checked={mostrarSessoes} onChange={(e) => setMostrarSessoes(e.target.checked)} />
          <span>
            {t('Sessões abertas: meus matches veem e entram nas minhas sessões sem precisar do link')}
            <small className="signup-dica">{t('Desligado, só entra quem receber o link de você. Dá para mudar depois no perfil.')}</small>
          </span>
        </label>

        <label className="signup-aceite">
          <input type="checkbox" checked={aceitou} onChange={(e) => setAceitou(e.target.checked)} />
          <span>
            {t('Tenho 18 anos ou mais e li e aceito os')}{' '}
            <a href="/?pagina=termos" target="_blank" rel="noreferrer">
              {t('Termos de uso')}
            </a>{' '}
            {t('e a')}{' '}
            <a href="/?pagina=privacidade" target="_blank" rel="noreferrer">
              {t('Política de privacidade')}
            </a>
            .
          </span>
        </label>

        {error !== '' && <p className="signup-error">{error}</p>}

        <button className="signup-submit" type="submit" disabled={enviando}>
          {enviando ? t('Criando conta...') : t('Criar conta')}
        </button>

        <p className="signup-switch">
          {t('Já tem conta?')}{' '}
          <button type="button" onClick={onIrParaLogin}>
            {t('Entrar')}
          </button>
        </p>
      </form>
    </section>
  )
}

export default SignupPage
