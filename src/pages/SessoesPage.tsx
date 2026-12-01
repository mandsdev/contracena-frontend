import { useEffect, useState, type FormEvent } from 'react'
import { buscarSalas, criarSala, ouvirTempoReal } from '../api.ts'
import type { Sala, Usuario } from '../api.ts'
import Avatar from '../components/Avatar.tsx'
import { useIdioma } from '../i18n/useIdioma.ts'
import './SessoesPage.css'

type SessoesPageProps = {
  usuario: Usuario
  onAbrirSala: (salaId: string) => void
  onIrParaCatalogo: () => void
}

function capaDaSala(sala: Pick<Sala, 'fonte' | 'videoId'>) {
  return sala.fonte === 'youtube' ? `https://i.ytimg.com/vi/${sala.videoId}/hqdefault.jpg` : null
}

function SessoesPage({ usuario, onAbrirSala, onIrParaCatalogo }: SessoesPageProps) {
  const { t } = useIdioma()
  const [salas, setSalas] = useState<Sala[]>([])
  const [status, setStatus] = useState<'carregando' | 'pronto' | 'erro'>('carregando')
  const [link, setLink] = useState('')
  const [titulo, setTitulo] = useState('')
  const [erro, setErro] = useState('')
  const [criando, setCriando] = useState(false)
  const [publica, setPublica] = useState(usuario.mostrarSessoes)

  const ehDrive = /drive\.google\.com|docs\.google\.com/i.test(link)

  useEffect(() => {
    let atual = true
    buscarSalas()
      .then((lista) => {
        if (!atual) return
        setSalas(lista)
        setStatus('pronto')
      })
      .catch(() => {
        if (atual) setStatus('erro')
      })

    const parar = ouvirTempoReal((aviso) => {
      if (aviso.tipo === 'sala:nova') {
        setSalas((lista) => [aviso.sala, ...lista.filter((s) => s.dono.id !== aviso.sala.dono.id)])
      }
    })
    return () => {
      atual = false
      parar()
    }
  }, [usuario.id])

  async function criar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (link.trim() === '') {
      setErro(t('Faltou colar o link do vídeo.'))
      return
    }
    setErro('')
    setCriando(true)
    try {
      const sala = await criarSala(link, ehDrive ? titulo : '', publica)
      onAbrirSala(sala.id)
    } catch (falha) {
      setErro(falha instanceof Error ? falha.message : t('Não consegui abrir a sessão. Tenta de novo?'))
      setCriando(false)
    }
  }

  const minhas = salas.filter((s) => s.dono.id === usuario.id)
  const dosOutros = salas.filter((s) => s.dono.id !== usuario.id)

  return (
    <section className="sessoes">
      <header className="matches-header sessoes-header">
        <h1 className="matches-title">
          {t('Assistir')} <span className="main-title-red">{t('junto')}</span>
        </h1>
        <p className="matches-subtitle">
          {t('Escolha um vídeo, chame seus matches e assistam juntos. Se alguém pausar, pausa pra todo mundo.')}
        </p>
      </header>

      <form className="sessoes-nova" onSubmit={criar}>
        <h2 className="sessoes-subtitulo">{t('Nova sessão')}</h2>
        <label className="signup-label">
          {t('Cole o link do YouTube ou do Google Drive')}
          <input
            className="signup-input"
            value={link}
            onChange={(e) => setLink(e.target.value)}
            placeholder={t('Cole o link aqui')}
            inputMode="url"
            autoComplete="off"
          />
        </label>

        {ehDrive && (
          <>
            <label className="signup-label">
              {t('Nome da sessão (opcional)')}
              <input
                className="signup-input"
                value={titulo}
                onChange={(e) => setTitulo(e.target.value)}
                placeholder={t('Ex.: nosso curta')}
                maxLength={120}
              />
            </label>
            <p className="sessoes-dica">
              {t('No Drive, o vídeo precisa estar liberado para "qualquer pessoa com o link". E vale só vídeo que vocês podem ver juntos, tá?')}
            </p>
          </>
        )}

        <label className="signup-aceite">
          <input type="checkbox" checked={publica} onChange={(e) => setPublica(e.target.checked)} />
          <span>
            {t('Sessão aberta para os meus matches')}
            <small className="signup-dica">
              {publica
                ? t('Seus matches recebem um aviso e podem entrar direto.')
                : t('Sessão privada: ninguém é avisado e só entra quem receber o link de você.')}
            </small>
          </span>
        </label>

        {erro && <p className="signup-error">{erro}</p>}

        <div className="sessoes-nova-botoes">
          <button className="perfil-botao vermelho" type="submit" disabled={criando}>
            {criando ? t('Abrindo...') : t('Abrir sessão')}
          </button>
          <button className="sessoes-trailer" type="button" onClick={onIrParaCatalogo}>
            {t('ou escolha um trailer no catálogo')}
          </button>
        </div>
      </form>

      {status === 'carregando' && <p className="empty-message">{t('Procurando sessões...')}</p>}
      {status === 'erro' && <p className="empty-message">{t('Não consegui buscar as sessões.')}</p>}

      {status === 'pronto' && (
        <>
          {minhas.length > 0 && <ListaDeSalas titulo={t('Sua sessão')} salas={minhas} onAbrir={onAbrirSala} />}
          <ListaDeSalas
            titulo={t('Dos seus matches')}
            salas={dosOutros}
            onAbrir={onAbrirSala}
            vazio={t('Nenhum match assistindo nada agora. Quando alguém abrir uma sessão, ela aparece aqui.')}
          />
        </>
      )}
    </section>
  )
}

function ListaDeSalas({
  titulo,
  salas,
  onAbrir,
  vazio,
}: {
  titulo: string
  salas: Sala[]
  onAbrir: (id: string) => void
  vazio?: string
}) {
  const { t } = useIdioma()
  return (
    <div className="sessoes-lista-bloco">
      <h2 className="sessoes-subtitulo">{titulo}</h2>
      {salas.length === 0 && vazio && <p className="sessoes-vazio">{vazio}</p>}
      <ul className="sessoes-lista">
        {salas.map((sala) => {
          const capa = capaDaSala(sala)
          return (
            <li key={sala.id}>
              <button className="sessao-card" onClick={() => onAbrir(sala.id)}>
                <span className="sessao-capa">
                  {capa ? <img src={capa} alt="" loading="lazy" /> : <span className="sessao-capa-drive">Drive</span>}
                  {sala.presentes.length > 0 && (
                    <span className="sessao-ao-vivo">{t('{n} assistindo', { n: sala.presentes.length })}</span>
                  )}
                </span>
                <span className="sessao-texto">
                  <span className="sessao-titulo">{sala.titulo}</span>
                  <span className="sessao-dono">
                    <Avatar nome={sala.dono.nome} fotoUrl={sala.dono.fotoUrl} tamanho={22} />
                    {sala.dono.nome.replace(' (teste)', '')}
                  </span>
                </span>
              </button>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

export default SessoesPage
