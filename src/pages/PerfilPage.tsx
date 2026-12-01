import { useEffect, useState, type FormEvent } from 'react'
import { atualizarPrivacidade, baixarMeusDados, buscarBloqueados, desbloquear, excluirConta } from '../api.ts'
import type { Bloqueado, Usuario } from '../api.ts'
import type { Movie } from '../components/MovieCard.tsx'
import ProfileView from '../components/ProfileView.tsx'
import ProfileEditor from '../components/ProfileEditor.tsx'
import { useIdioma } from '../i18n/useIdioma.ts'
import './SignupPage.css'
import './PerfilPage.css'

type PerfilPageProps = {
  usuario: Usuario
  favoritos: Movie[]
  onAtualizar: (usuario: Usuario) => void
  onOpen: (movie: Movie) => void
  onContaExcluida: () => void
}

function PerfilPage({ usuario, favoritos, onAtualizar, onOpen, onContaExcluida }: PerfilPageProps) {
  const { t } = useIdioma()
  const [editando, setEditando] = useState(false)
  const [baixando, setBaixando] = useState(false)
  const [erroDownload, setErroDownload] = useState('')
  const [bloqueados, setBloqueados] = useState<Bloqueado[]>([])
  const [statusBloqueados, setStatusBloqueados] = useState<'carregando' | 'pronto' | 'erro'>('carregando')
  const [excluindo, setExcluindo] = useState(false)
  const [senha, setSenha] = useState('')
  const [certeza, setCerteza] = useState(false)
  const [erro, setErro] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [salvandoPrivacidade, setSalvandoPrivacidade] = useState(false)
  const [erroPrivacidade, setErroPrivacidade] = useState('')

  async function mudarSessoesAbertas(mostrarSessoes: boolean) {
    setSalvandoPrivacidade(true)
    setErroPrivacidade('')
    try {
      onAtualizar(await atualizarPrivacidade(mostrarSessoes))
    } catch {
      setErroPrivacidade(t('Não consegui salvar. Tenta de novo daqui a pouco.'))
    } finally {
      setSalvandoPrivacidade(false)
    }
  }

  useEffect(() => {
    buscarBloqueados()
      .then((lista) => {
        setBloqueados(lista)
        setStatusBloqueados('pronto')
      })
      .catch(() => setStatusBloqueados('erro'))
  }, [usuario.id])

  async function tirarBloqueio(id: number) {
    const antes = bloqueados
    setBloqueados(bloqueados.filter((b) => b.id !== id))
    try {
      await desbloquear(id)
    } catch {
      setBloqueados(antes)
    }
  }

  async function confirmarExclusao(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (senha === '') {
      setErro(t('Digite sua senha para confirmar.'))
      return
    }
    if (!certeza) {
      setErro(t('Marque a caixinha confirmando que entende que não dá para desfazer.'))
      return
    }

    setErro('')
    setEnviando(true)
    try {
      await excluirConta(senha)
      onContaExcluida()
    } catch (falha) {
      setErro(falha instanceof Error ? falha.message : t('Não consegui excluir a conta.'))
      setEnviando(false)
    }
  }

  return (
    <section className="conta">
      <header className="matches-header">
        <h1 className="matches-title">
          {t('Seu')} <span className="main-title-red">{t('perfil')}</span>
        </h1>
        <p className="matches-subtitle">{t('É assim que as pessoas veem você quando abrem o seu perfil.')}</p>
      </header>

      <div className="conta-perfil">
        {editando ? (
          <ProfileEditor
            usuario={usuario}
            favoritos={favoritos}
            onAtualizar={onAtualizar}
            onFechar={() => setEditando(false)}
          />
        ) : (
          <ProfileView perfil={usuario} onOpen={onOpen}>
            <button className="perfil-botao" onClick={() => setEditando(true)}>
              {t('Editar perfil')}
            </button>
          </ProfileView>
        )}
      </div>

      <div className="conta-bloco">
        <h2 className="conta-subtitulo">{t('Conta')}</h2>
        <dl className="conta-dados">
          <dt>{t('E-mail')}</dt>
          <dd>{usuario.email}</dd>
        </dl>
        <p className="conta-texto">{t('Seu e-mail não aparece para outras pessoas.')}</p>
      </div>

      <div className="conta-bloco">
        <h2 className="conta-subtitulo">{t('Privacidade das sessões')}</h2>
        <label className="conta-check">
          <input
            type="checkbox"
            checked={usuario.mostrarSessoes}
            disabled={salvandoPrivacidade}
            onChange={(e) => mudarSessoesAbertas(e.target.checked)}
          />
          {t('Sessões abertas: meus matches veem e entram nas minhas sessões sem precisar do link')}
        </label>
        <p className="conta-texto">
          {usuario.mostrarSessoes
            ? t('Seus matches recebem um aviso quando você abre uma sessão e podem entrar direto.')
            : t('Suas sessões são privadas: ninguém é avisado e só entra quem receber o link de você.')}{' '}
          {t('Esse é o padrão: dá para mudar em cada sessão na hora de abrir.')}
        </p>
        {erroPrivacidade && <p className="signup-error">{erroPrivacidade}</p>}
      </div>

      <div className="conta-bloco">
        <h2 className="conta-subtitulo">{t('Pessoas bloqueadas')}</h2>
        {statusBloqueados === 'carregando' && <p className="conta-texto">{t('Carregando...')}</p>}
        {statusBloqueados === 'erro' && (
          <p className="conta-texto">{t('Não consegui buscar a lista. Tenta de novo daqui a pouco.')}</p>
        )}
        {statusBloqueados === 'pronto' && bloqueados.length === 0 && (
          <p className="conta-texto">{t('Você não bloqueou ninguém.')}</p>
        )}
        {bloqueados.length > 0 && (
          <ul className="conta-bloqueados">
            {bloqueados.map((pessoa) => (
              <li key={pessoa.id}>
                <span>{pessoa.nome.replace(' (teste)', '')}</span>
                <button onClick={() => tirarBloqueio(pessoa.id)}>{t('Desbloquear')}</button>
              </li>
            ))}
          </ul>
        )}
        {bloqueados.length > 0 && (
          <p className="conta-texto">
            {t('Desbloquear não refaz o match: vocês voltam a se ver em Sua contracena e podem dar match de novo.')}
          </p>
        )}
      </div>

      <div className="conta-bloco">
        <h2 className="conta-subtitulo">{t('Seus dados')}</h2>
        <p className="conta-texto">
          {t('Baixe uma cópia de tudo o que o Contracena guarda sobre você: conta, perfil, favoritos, matches, mensagens e sessões.')}
        </p>
        <button
          className="perfil-botao conta-baixar"
          disabled={baixando}
          onClick={async () => {
            setBaixando(true)
            setErroDownload('')
            try {
              await baixarMeusDados()
            } catch (falha) {
              setErroDownload(falha instanceof Error ? falha.message : t('Não deu certo. Tenta de novo?'))
            } finally {
              setBaixando(false)
            }
          }}
        >
          {baixando ? t('Preparando...') : t('Baixar meus dados')}
        </button>
        {erroDownload && <p className="signup-error">{erroDownload}</p>}
        <p className="conta-texto">
          {t('Saiba mais na nossa')}{' '}
          <a className="conta-link" href="/?pagina=privacidade" target="_blank" rel="noreferrer">
            {t('Política de privacidade')}
          </a>
          .
        </p>
      </div>

      <div className="conta-bloco conta-perigo">
        <h2 className="conta-subtitulo">{t('Excluir conta')}</h2>
        <p className="conta-texto">
          {t('Isso apaga para sempre seu perfil, seus favoritos, seus matches e todas as suas conversas.')}
        </p>

        {!excluindo ? (
          <button className="conta-botao-perigo" onClick={() => setExcluindo(true)}>
            {t('Quero excluir minha conta')}
          </button>
        ) : (
          <form className="conta-form" onSubmit={confirmarExclusao}>
            <label className="signup-label">
              {t('Sua senha')}
              <input
                className="signup-input"
                type="password"
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
                autoComplete="current-password"
              />
            </label>

            <label className="conta-check">
              <input type="checkbox" checked={certeza} onChange={(e) => setCerteza(e.target.checked)} />
              {t('Entendo que não dá para desfazer.')}
            </label>

            {erro && <p className="signup-error">{erro}</p>}

            <div className="conta-form-botoes">
              <button
                type="button"
                onClick={() => {
                  setExcluindo(false)
                  setSenha('')
                  setCerteza(false)
                  setErro('')
                }}
              >
                {t('Cancelar')}
              </button>
              <button type="submit" className="conta-botao-perigo" disabled={enviando}>
                {enviando ? t('Excluindo...') : t('Excluir para sempre')}
              </button>
            </div>
          </form>
        )}
      </div>
    </section>
  )
}

export default PerfilPage
