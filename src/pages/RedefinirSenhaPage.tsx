import { useState, type FormEvent } from 'react'
import { redefinirSenha } from '../api.ts'
import type { Usuario } from '../api.ts'
import { useIdioma } from '../i18n/useIdioma.ts'
import ForcaDaSenha, { AvisoDeConfirmacao, avaliarSenha } from '../components/ForcaDaSenha.tsx'
import './SignupPage.css'

type RedefinirSenhaPageProps = {
  token: string
  onPronto: (usuario: Usuario) => void
  onPedirOutroLink: () => void
}

function RedefinirSenhaPage({ token, onPronto, onPedirOutroLink }: RedefinirSenhaPageProps) {
  const { t } = useIdioma()
  const [senha, setSenha] = useState('')
  const [confirmacao, setConfirmacao] = useState('')
  const [erro, setErro] = useState('')
  const [linkInvalido, setLinkInvalido] = useState(false)
  const [enviando, setEnviando] = useState(false)

  async function salvar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (senha.length < 8) {
      setErro(t('A senha precisa ter pelo menos 8 caracteres.'))
      return
    }
    if (avaliarSenha(senha).nivel === 'fraca') {
      setErro(t('Essa senha está fraca. Siga as dicas embaixo do campo para deixá-la mais segura.'))
      return
    }
    if (senha !== confirmacao) {
      setErro(t('As senhas não são iguais.'))
      return
    }
    setErro('')
    setEnviando(true)
    try {
      onPronto(await redefinirSenha(token, senha))
    } catch (falha) {
      setErro(falha instanceof Error ? falha.message : t('Não deu certo. Tenta de novo?'))
      setLinkInvalido(true)
      setEnviando(false)
    }
  }

  return (
    <section className="signup">
      <form className="signup-card" onSubmit={salvar}>
        <h1 className="signup-title">{t('Senha nova')}</h1>
        <p className="signup-text">{t('Escolha uma senha nova para a sua conta. Depois disso, você já entra direto.')}</p>

        <label className="signup-label">
          {t('Senha nova')}
          <input
            className="signup-input"
            type="password"
            value={senha}
            onChange={(e) => setSenha(e.target.value)}
            placeholder={t('Crie uma senha forte')}
            autoComplete="new-password"
          />
          <ForcaDaSenha senha={senha} />
        </label>

        <label className="signup-label">
          {t('Repita a senha')}
          <input
            className="signup-input"
            type="password"
            value={confirmacao}
            onChange={(e) => setConfirmacao(e.target.value)}
            placeholder={t('Digite a senha de novo')}
            autoComplete="new-password"
          />
          <AvisoDeConfirmacao senha={senha} confirmacao={confirmacao} />
        </label>

        {erro && <p className="signup-error">{erro}</p>}

        <button className="signup-submit" type="submit" disabled={enviando}>
          {enviando ? t('Salvando...') : t('Salvar e entrar')}
        </button>

        {linkInvalido && (
          <p className="signup-switch">
            {t('O link não funcionou?')}{' '}
            <button type="button" onClick={onPedirOutroLink}>
              {t('Pedir outro')}
            </button>
          </p>
        )}
      </form>
    </section>
  )
}

export default RedefinirSenhaPage
