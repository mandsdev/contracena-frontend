import { useEffect, useState, type FormEvent } from 'react'
import { buscarSalas, criarSala, ouvirTempoReal } from '../api.ts'
import type { Sala, Usuario } from '../api.ts'
import Avatar from '../components/Avatar.tsx'
import './SessoesPage.css'

type SessoesPageProps = {
  usuario: Usuario
  onAbrirSala: (salaId: string) => void
  onIrParaCatalogo: () => void
}

export function capaDaSala(sala: Pick<Sala, 'fonte' | 'videoId'>) {
  return sala.fonte === 'youtube' ? `https://i.ytimg.com/vi/${sala.videoId}/hqdefault.jpg` : null
}

function SessoesPage({ usuario, onAbrirSala, onIrParaCatalogo }: SessoesPageProps) {
  const [salas, setSalas] = useState<Sala[]>([])
  const [status, setStatus] = useState<'carregando' | 'pronto' | 'erro'>('carregando')
  const [link, setLink] = useState('')
  const [titulo, setTitulo] = useState('')
  const [erro, setErro] = useState('')
  const [criando, setCriando] = useState(false)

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
      setErro('Cole o link do vídeo.')
      return
    }
    setErro('')
    setCriando(true)
    try {
      const sala = await criarSala(link, ehDrive ? titulo : '')
      onAbrirSala(sala.id)
    } catch (falha) {
      setErro(falha instanceof Error ? falha.message : 'Não consegui criar a sessão.')
      setCriando(false)
    }
  }

  const minhas = salas.filter((s) => s.dono.id === usuario.id)
  const dosOutros = salas.filter((s) => s.dono.id !== usuario.id)

  return (
    <section className="sessoes">
      <header className="matches-header sessoes-header">
        <h1 className="matches-title">
          Assistir <span className="main-title-red">junto</span>
        </h1>
        <p className="matches-subtitle">
          Abra uma sessão e assista com seus matches ao mesmo tempo: quando alguém dá play ou pausa, acontece para todo
          mundo.
        </p>
      </header>

      <form className="sessoes-nova" onSubmit={criar}>
        <h2 className="sessoes-subtitulo">Nova sessão</h2>
        <label className="signup-label">
          Link do YouTube ou do Google Drive
          <input
            className="signup-input"
            value={link}
            onChange={(e) => setLink(e.target.value)}
            placeholder="Cole o link aqui"
            inputMode="url"
            autoComplete="off"
          />
        </label>

        {ehDrive && (
          <>
            <label className="signup-label">
              Nome da sessão (opcional)
              <input
                className="signup-input"
                value={titulo}
                onChange={(e) => setTitulo(e.target.value)}
                placeholder="Ex.: nosso curta"
                maxLength={120}
              />
            </label>
            <p className="sessoes-dica">
              No Drive, o vídeo precisa estar compartilhado como "qualquer pessoa com o link". Use só vídeos que vocês
              têm o direito de assistir juntos.
            </p>
          </>
        )}

        {erro && <p className="signup-error">{erro}</p>}

        <div className="sessoes-nova-botoes">
          <button className="perfil-botao vermelho" type="submit" disabled={criando}>
            {criando ? 'Criando...' : 'Criar sessão'}
          </button>
          <button className="sessoes-trailer" type="button" onClick={onIrParaCatalogo}>
            ou escolha um trailer no catálogo
          </button>
        </div>
      </form>

      {status === 'carregando' && <p className="empty-message">Procurando sessões...</p>}
      {status === 'erro' && <p className="empty-message">Não consegui buscar as sessões.</p>}

      {status === 'pronto' && (
        <>
          {minhas.length > 0 && <ListaDeSalas titulo="Sua sessão" salas={minhas} onAbrir={onAbrirSala} />}
          <ListaDeSalas
            titulo="Dos seus matches"
            salas={dosOutros}
            onAbrir={onAbrirSala}
            vazio="Nenhum match com sessão aberta agora. Quando alguém abrir, aparece aqui na hora."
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
                    <span className="sessao-ao-vivo">{sala.presentes.length} assistindo</span>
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
