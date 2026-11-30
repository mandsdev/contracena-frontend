import { useEffect, useRef, useState, type FormEvent } from 'react'
import { abrirSala, encerrarSala, enviarMensagemNaSala, ouvirTempoReal } from '../api.ts'
import type { MensagemDaSala, Pessoa, SalaCompleta, Usuario } from '../api.ts'
import PlayerDaSala from '../components/PlayerDaSala.tsx'
import Avatar from '../components/Avatar.tsx'
import { useSincronizarSala } from '../hooks/useSincronizarSala.ts'
import './SalaPage.css'

type SalaPageProps = {
  salaId: string
  usuario: Usuario
  onVoltar: () => void
}

function primeiroNome(nome: string) {
  return nome.replace(' (teste)', '').split(' ')[0]
}

function horario(criadoEm: string) {
  const data = new Date(criadoEm.replace(' ', 'T') + 'Z')
  if (Number.isNaN(data.getTime())) return ''
  return data.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
}

function SalaPage({ salaId, usuario, onVoltar }: SalaPageProps) {
  const [resultado, setResultado] = useState<{ id: string; sala: SalaCompleta | null; erro: string } | null>(null)
  const sala = resultado?.id === salaId ? resultado.sala : null
  const erro = resultado?.id === salaId ? resultado.erro : ''

  useEffect(() => {
    let atual = true
    abrirSala(salaId)
      .then((dados) => {
        if (!atual) return
        if (!dados.ativa) setResultado({ id: salaId, sala: null, erro: 'Essa sessão já foi encerrada.' })
        else setResultado({ id: salaId, sala: dados, erro: '' })
      })
      .catch((falha) => {
        const mensagem = falha instanceof Error ? falha.message : 'Não consegui abrir a sessão.'
        if (atual) setResultado({ id: salaId, sala: null, erro: mensagem })
      })
    return () => {
      atual = false
    }
  }, [salaId])

  if (erro || !sala) {
    return (
      <section className="sala">
        <button className="sala-voltar" onClick={onVoltar}>
          ‹ Sessões
        </button>
        <p className="empty-message">{erro || 'Abrindo a sessão...'}</p>
      </section>
    )
  }

  return <SalaAberta key={sala.id} sala={sala} usuario={usuario} onVoltar={onVoltar} />
}

function SalaAberta({ sala, usuario, onVoltar }: { sala: SalaCompleta; usuario: Usuario; onVoltar: () => void }) {
  const [presentes, setPresentes] = useState<Pessoa[]>(sala.presentes)
  const [mensagens, setMensagens] = useState<MensagemDaSala[]>(sala.mensagens)
  const [encerrada, setEncerrada] = useState(false)
  const [texto, setTexto] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [erroEnvio, setErroEnvio] = useState('')
  const [copiado, setCopiado] = useState(false)
  const fimRef = useRef<HTMLDivElement>(null)

  const sincronia = useSincronizarSala(sala.id, usuario.id, { estado: sala.estado, agora: sala.agora })
  const souDono = sala.dono.id === usuario.id

  useEffect(() => {
    return ouvirTempoReal((aviso) => {
      if (!('sala' in aviso) || aviso.sala !== sala.id) return
      if (aviso.tipo === 'sala:presenca') setPresentes(aviso.presentes)
      if (aviso.tipo === 'sala:encerrada') setEncerrada(true)
      if (aviso.tipo === 'sala:mensagem') {
        setMensagens((lista) => (lista.some((m) => m.id === aviso.mensagem.id) ? lista : [...lista, aviso.mensagem]))
      }
    })
  }, [sala.id])

  useEffect(() => {
    fimRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
  }, [mensagens])

  async function enviar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (texto.trim() === '' || enviando) return
    setEnviando(true)
    setErroEnvio('')
    try {
      const nova = await enviarMensagemNaSala(sala.id, texto)
      setMensagens((lista) => (lista.some((m) => m.id === nova.id) ? lista : [...lista, nova]))
      setTexto('')
    } catch (falha) {
      setErroEnvio(falha instanceof Error ? falha.message : 'Não consegui enviar.')
    } finally {
      setEnviando(false)
    }
  }

  async function encerrar() {
    try {
      await encerrarSala(sala.id)
      setEncerrada(true)
    } catch {
    }
  }

  async function copiarLink() {
    const link = `${window.location.origin}/?sessao=${sala.id}`
    try {
      await navigator.clipboard.writeText(link)
      setCopiado(true)
      setTimeout(() => setCopiado(false), 2000)
    } catch {
      window.prompt('Copie o link da sessão:', link)
    }
  }

  if (encerrada) {
    return (
      <section className="sala">
        <button className="sala-voltar" onClick={onVoltar}>
          ‹ Sessões
        </button>
        <div className="sala-fim">
          <h1>Acabou a sessão</h1>
          <p>
            {souDono
              ? 'Você fechou a sessão. Quando quiser, é só abrir outra.'
              : `${primeiroNome(sala.dono.nome)} fechou a sessão. Que tal abrir uma sua?`}
          </p>
          <button className="perfil-botao" onClick={onVoltar}>
            Voltar para as sessões
          </button>
        </div>
      </section>
    )
  }

  return (
    <section className="sala">
      <div className="sala-topo">
        <button className="sala-voltar" onClick={onVoltar}>
          ‹ Sessões
        </button>
        <div className="sala-topo-acoes">
          <button className="perfil-botao" onClick={copiarLink}>
            {copiado ? 'Link copiado!' : 'Copiar link'}
          </button>
          {souDono && (
            <button className="perfil-botao" onClick={encerrar}>
              Encerrar
            </button>
          )}
        </div>
      </div>

      <div className="sala-layout">
        <div className="sala-palco">
          <div className="sala-video">
            <PlayerDaSala
              fonte={sala.fonte}
              videoId={sala.videoId}
              onPronto={sincronia.aoPronto}
              onEvento={sincronia.aoEvento}
            />

            {sincronia.precisaEntrar && (
              <button className="sala-entrar" onClick={sincronia.entrar}>
                <span className="sala-entrar-titulo">Entrar na sessão</span>
                <span className="sala-entrar-texto">
                  {presentes.length > 1
                    ? `${presentes.length - 1 === 1 ? 'Tem 1 pessoa' : `Tem ${presentes.length - 1} pessoas`} te esperando aqui.`
                    : 'Quem chegar depois entra no mesmo pedaço do vídeo que você.'}
                </span>
              </button>
            )}

            {sincronia.semSom && (
              <button className="sala-som" onClick={sincronia.ativarSom}>
                Ativar som
              </button>
            )}
          </div>

          <div className="sala-info">
            <p className="sala-fonte">{sala.fonte === 'youtube' ? 'YouTube' : 'Google Drive'}</p>
            <h1 className="sala-titulo">{sala.titulo}</h1>
            <div className="sala-pessoas">
              <div className="sala-avatares">
                {presentes.slice(0, 6).map((pessoa) => (
                  <Avatar key={pessoa.id} nome={pessoa.nome} fotoUrl={pessoa.fotoUrl} tamanho={30} />
                ))}
              </div>
              <span>
                {presentes.length === 0
                  ? 'Ninguém por aqui ainda'
                  : presentes.length === 1
                    ? presentes[0].id === usuario.id
                      ? 'Só você por enquanto'
                      : `${primeiroNome(presentes[0].nome)} está aqui`
                    : `${presentes.length} pessoas assistindo`}
              </span>
              {sincronia.aviso && <span className="sala-aviso">{sincronia.aviso}</span>}
            </div>
            {sala.fonte === 'drive' && (
              <p className="sala-lembrete">Vale só vídeo que vocês podem ver juntos, combinado?</p>
            )}
          </div>
        </div>

        <aside className="sala-chat">
          <header className="sala-chat-topo">
            <h2 className="sala-chat-titulo">Chat</h2>
            <span className="sala-chat-online">
              <span className="sala-chat-bolinha" aria-hidden="true" />
              {presentes.length <= 1 ? 'Só você aqui' : `${presentes.length} pessoas aqui`}
            </span>
          </header>
          <div className="sala-mensagens">
            {mensagens.length === 0 && (
              <div className="sala-chat-vazio">
                <p className="sala-chat-vazio-titulo">Nada por aqui ainda</p>
                <p>Comenta a cena, chuta um palpite ou só manda um oi.</p>
              </div>
            )}
            {mensagens.map((mensagem, indice) => {
              const minha = mensagem.de?.id === usuario.id
              const anterior = mensagens[indice - 1]
              const continua = anterior !== undefined && anterior.de?.id === mensagem.de?.id
              const classes = ['sala-msg', minha ? 'minha' : '', continua ? 'continua' : ''].filter(Boolean).join(' ')
              return (
                <div key={mensagem.id} className={classes}>
                  {!minha && (
                    <span className="sala-msg-avatar">
                      {!continua && (
                        <Avatar nome={mensagem.de?.nome ?? '?'} fotoUrl={mensagem.de?.fotoUrl} tamanho={30} />
                      )}
                    </span>
                  )}
                  <div className="sala-msg-corpo">
                    {!minha && !continua && (
                      <span className="sala-msg-autor">
                        {mensagem.de ? primeiroNome(mensagem.de.nome) : 'Conta excluída'}
                      </span>
                    )}
                    <p className="sala-msg-balao">
                      {mensagem.texto}
                      <span className="sala-msg-hora">{horario(mensagem.criadoEm)}</span>
                    </p>
                  </div>
                </div>
              )
            })}
            <div ref={fimRef} />
          </div>
          {erroEnvio && <p className="signup-error sala-erro">{erroEnvio}</p>}
          <form className="sala-envio" onSubmit={enviar}>
            <input
              value={texto}
              onChange={(e) => setTexto(e.target.value)}
              placeholder="Comenta a cena..."
              maxLength={500}
              aria-label="Escrever no chat da sessão"
            />
            <button type="submit" disabled={enviando || texto.trim() === ''}>
              Enviar
            </button>
          </form>
        </aside>
      </div>
    </section>
  )
}

export default SalaPage
