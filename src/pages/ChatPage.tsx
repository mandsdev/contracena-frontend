import { useEffect, useRef, useState, type FormEvent } from 'react'
import {
  MOTIVOS_DE_DENUNCIA,
  bloquear,
  buscarConversas,
  buscarMensagens,
  denunciar,
  enviarMensagem,
  ouvirMensagens,
} from '../api.ts'
import type { Conversa, Mensagem, Usuario } from '../api.ts'
import Avatar from '../components/Avatar.tsx'
import { LOCALE } from '../i18n/idioma.ts'
import { useIdioma } from '../i18n/useIdioma.ts'
import './ChatPage.css'

type ChatPageProps = {
  usuario: Usuario
  conversaInicial: number | null
  onIrParaContracena: () => void
  onVerPerfil: (usuarioId: number) => void
}

function primeiroNome(nome: string) {
  return nome.replace(' (teste)', '').split(' ')[0]
}

function horario(criadoEm: string, locale: string) {
  const data = new Date(criadoEm.replace(' ', 'T') + 'Z')
  if (Number.isNaN(data.getTime())) return ''
  return data.toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' })
}

function ChatPage({ usuario, conversaInicial, onIrParaContracena, onVerPerfil }: ChatPageProps) {
  const { t, idioma } = useIdioma()
  const [conversas, setConversas] = useState<Conversa[]>([])
  const [aberta, setAberta] = useState<number | null>(conversaInicial)
  const [mensagens, setMensagens] = useState<Mensagem[]>([])
  const [texto, setTexto] = useState('')
  const [status, setStatus] = useState<'carregando' | 'pronto' | 'erro'>('carregando')
  const [erroEnvio, setErroEnvio] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [acao, setAcao] = useState<'bloquear' | 'denunciar' | null>(null)
  const [motivo, setMotivo] = useState('')
  const [detalhes, setDetalhes] = useState('')
  const [erroAcao, setErroAcao] = useState('')
  const [processando, setProcessando] = useState(false)
  const [aviso, setAviso] = useState('')
  const [opcoes, setOpcoes] = useState(false)

  const [conversaAnterior, setConversaAnterior] = useState(aberta)
  const abertaRef = useRef<number | null>(aberta)

  if (conversaAnterior !== aberta) {
    setConversaAnterior(aberta)
    setAcao(null)
    setOpcoes(false)
    setErroAcao('')
    setMensagens([])
    setErroEnvio('')
  }
  const fimRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    abertaRef.current = aberta
  }, [aberta])

  useEffect(() => {
    buscarConversas()
      .then((lista) => {
        setConversas(lista)
        setStatus('pronto')
        setAberta((atual) => atual ?? (window.innerWidth > 760 ? lista[0]?.usuario.id ?? null : null))
      })
      .catch(() => setStatus('erro'))
  }, [usuario.id])

  useEffect(() => {
    if (aberta === null) return
    let atual = true
    buscarMensagens(aberta)
      .then((lista) => {
        if (atual) setMensagens(lista)
      })
      .catch(() => {
        if (atual) setErroEnvio(t('Não consegui abrir essa conversa.'))
      })
    return () => {
      atual = false
    }
  }, [aberta, t])

  useEffect(() => {
    return ouvirMensagens((conversaCom, mensagem) => {
      if (conversaCom === abertaRef.current) {
        setMensagens((lista) => (lista.some((m) => m.id === mensagem.id) ? lista : [...lista, mensagem]))
      }
      setConversas((lista) => {
        const atualizada = lista.map((c) =>
          c.usuario.id === conversaCom ? { ...c, ultimaMensagem: mensagem } : c,
        )
        return [...atualizada].sort((a, b) => (b.ultimaMensagem?.id ?? 0) - (a.ultimaMensagem?.id ?? 0))
      })
    })
  }, [usuario.id])

  useEffect(() => {
    fimRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [mensagens])

  async function enviar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (aberta === null || texto.trim() === '' || enviando) return

    setEnviando(true)
    setErroEnvio('')
    try {
      const nova = await enviarMensagem(aberta, texto)
      setMensagens((lista) => (lista.some((m) => m.id === nova.id) ? lista : [...lista, nova]))
      setTexto('')
    } catch (erro) {
      setErroEnvio(erro instanceof Error ? erro.message : t('Não consegui enviar.'))
    } finally {
      setEnviando(false)
    }
  }

  function abrirAcao(qual: 'bloquear' | 'denunciar') {
    setAcao((atual) => (atual === qual ? null : qual))
    setMotivo('')
    setDetalhes('')
    setErroAcao('')
  }

  async function confirmarAcao(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (aberta === null || acao === null || processando) return
    if (acao === 'denunciar' && motivo === '') {
      setErroAcao(t('Escolha um motivo.'))
      return
    }

    const pessoa = conversas.find((c) => c.usuario.id === aberta)
    const nome = pessoa ? primeiroNome(pessoa.usuario.nome) : t('Essa pessoa')

    setProcessando(true)
    setErroAcao('')
    try {
      if (acao === 'bloquear') await bloquear(aberta)
      else await denunciar(aberta, motivo, detalhes)

      setConversas((lista) => lista.filter((c) => c.usuario.id !== aberta))
      setAberta(null)
      setMensagens([])
      setAviso(
        acao === 'bloquear'
          ? t('Pronto, {nome} foi bloqueado(a). Vocês não se veem mais por aqui.', { nome })
          : t('Recebemos sua denúncia. {nome} foi bloqueado(a) e não vai mais falar com você.', { nome }),
      )
    } catch (erro) {
      setErroAcao(erro instanceof Error ? erro.message : t('Não deu certo. Tente de novo.'))
    } finally {
      setProcessando(false)
    }
  }

  const conversaAberta = conversas.find((c) => c.usuario.id === aberta) ?? null
  const sugestao = conversaAberta?.emComum
    ? t('Oi! Vi que você também ama {titulo}. O que mais te marcou?', { titulo: conversaAberta.emComum.title })
    : t('Oi! Parece que a gente tem o mesmo gosto pra filmes. O que você tá assistindo?')

  return (
    <section className={aberta !== null ? 'chat conversando' : 'chat'}>
      <header className="chat-header">
        <h1 className="matches-title">
          {t('Suas')} <span className="main-title-red">{t('conversas')}</span>
        </h1>
      </header>

      {status === 'carregando' && <p className="empty-message">{t('Carregando conversas...')}</p>}
      {status === 'erro' && (
        <p className="empty-message">{t('Não consegui buscar as conversas. Tenta de novo daqui a pouco.')}</p>
      )}

      {aviso && (
        <p className="chat-aviso" role="status">
          {aviso}
          <button onClick={() => setAviso('')} aria-label={t('Fechar aviso')}>
            ×
          </button>
        </p>
      )}

      {status === 'pronto' && conversas.length === 0 && (
        <div className="chat-vazio">
          <p>{t('Você ainda não tem matches. Dá uma olhada em quem tem o seu gosto!')}</p>
          <button onClick={onIrParaContracena}>{t('Ver sua contracena')}</button>
        </div>
      )}

      {status === 'pronto' && conversas.length > 0 && (
        <div className={aberta === null ? 'chat-layout' : 'chat-layout com-conversa'}>
          <ul className="chat-lista">
            {conversas.map((conversa) => (
              <li key={conversa.usuario.id}>
                <button
                  className={conversa.usuario.id === aberta ? 'chat-contato ativo' : 'chat-contato'}
                  onClick={() => setAberta(conversa.usuario.id)}
                >
                  <Avatar nome={conversa.usuario.nome} fotoUrl={conversa.usuario.fotoUrl} tamanho={44} />
                  <span className="chat-contato-texto">
                    <span className="chat-contato-nome">
                      {conversa.usuario.nome.replace(' (teste)', '')}
                      {conversa.usuario.usuario && <small className="nome-de-usuario">@{conversa.usuario.usuario}</small>}
                    </span>
                    <span className="chat-contato-previa">
                      {conversa.ultimaMensagem
                        ? (conversa.ultimaMensagem.minha ? t('Você: ') : '') + conversa.ultimaMensagem.texto
                        : t('Diga oi!')}
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>

          {conversaAberta && (
            <div className="chat-conversa">
              <div className="chat-conversa-topo">
                <button className="chat-voltar" onClick={() => setAberta(null)} aria-label={t('Voltar para a lista')}>
                  ‹
                </button>
                <button className="chat-pessoa" onClick={() => onVerPerfil(conversaAberta.usuario.id)}>
                  <Avatar nome={conversaAberta.usuario.nome} fotoUrl={conversaAberta.usuario.fotoUrl} tamanho={36} />
                  <span className="chat-pessoa-texto">
                    <h2>{conversaAberta.usuario.nome.replace(' (teste)', '')}</h2>
                    {conversaAberta.usuario.usuario && (
                      <small className="nome-de-usuario">@{conversaAberta.usuario.usuario}</small>
                    )}
                  </span>
                </button>
                {conversaAberta.usuario.teste && <span className="match-teste">{t('perfil de teste')}</span>}
                <div className="chat-opcoes">
                  <button
                    className="chat-opcoes-botao"
                    onClick={() => setOpcoes((aberto) => !aberto)}
                    aria-expanded={opcoes}
                    aria-label={t('Mais opções')}
                  >
                    <span aria-hidden="true">•••</span>
                  </button>
                  {opcoes && (
                    <div className="chat-opcoes-menu">
                      <button
                        onClick={() => {
                          setOpcoes(false)
                          abrirAcao('denunciar')
                        }}
                      >
                        {t('Denunciar')}
                      </button>
                      <button
                        onClick={() => {
                          setOpcoes(false)
                          abrirAcao('bloquear')
                        }}
                      >
                        {t('Bloquear')}
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {acao && (
                <div className="chat-painel-fundo" onClick={() => setAcao(null)}>
                  <form className="chat-painel" onSubmit={confirmarAcao} onClick={(e) => e.stopPropagation()}>
                    {acao === 'bloquear' ? (
                      <>
                        <h3 className="chat-painel-titulo">
                          {t('Bloquear {nome}?', { nome: primeiroNome(conversaAberta.usuario.nome) })}
                        </h3>
                        <p>
                          {t('Vocês deixam de se ver e esta conversa some. Se mudar de ideia, dá para desbloquear no seu Perfil.')}
                        </p>
                      </>
                    ) : (
                      <>
                        <h3 className="chat-painel-titulo">
                          {t('Denunciar {nome}', { nome: primeiroNome(conversaAberta.usuario.nome) })}
                        </h3>
                        <p>{t('O que aconteceu? A gente também bloqueia essa pessoa pra você.')}</p>
                        <div className="chat-motivos">
                          {MOTIVOS_DE_DENUNCIA.map((m) => (
                            <label key={m.valor} className={motivo === m.valor ? 'escolhido' : ''}>
                              <input
                                type="radio"
                                name="motivo"
                                value={m.valor}
                                checked={motivo === m.valor}
                                onChange={() => setMotivo(m.valor)}
                              />
                              {t(m.texto)}
                            </label>
                          ))}
                        </div>
                        <textarea
                          value={detalhes}
                          onChange={(e) => setDetalhes(e.target.value)}
                          placeholder={t('Se quiser, conta com suas palavras')}
                          maxLength={500}
                          rows={3}
                          aria-label={t('Detalhes da denúncia')}
                        />
                      </>
                    )}

                    {erroAcao && <p className="signup-error">{erroAcao}</p>}

                    <div className="chat-painel-botoes">
                      <button type="button" onClick={() => setAcao(null)}>
                        {t('Cancelar')}
                      </button>
                      <button type="submit" className="perigo" disabled={processando}>
                        {processando ? t('Enviando...') : acao === 'bloquear' ? t('Bloquear') : t('Denunciar')}
                      </button>
                    </div>
                  </form>
                </div>
              )}

              <div className="chat-mensagens">
                {mensagens.length === 0 && !erroEnvio && (
                  <div className="chat-sugestao">
                    <p>{t('Não sabe como começar? Toca aqui:')}</p>
                    <button onClick={() => setTexto(sugestao)}>{sugestao}</button>
                  </div>
                )}

                {mensagens.map((mensagem) => (
                  <div key={mensagem.id} className={mensagem.minha ? 'chat-balao meu' : 'chat-balao'}>
                    {!mensagem.minha && (
                      <span className="chat-autor">{primeiroNome(conversaAberta.usuario.nome)}</span>
                    )}
                    <p>{mensagem.texto}</p>
                    <span className="chat-hora">{horario(mensagem.criadoEm, LOCALE[idioma])}</span>
                  </div>
                ))}
                <div ref={fimRef} />
              </div>

              {erroEnvio && <p className="signup-error chat-erro">{erroEnvio}</p>}

              <form className="chat-envio" onSubmit={enviar}>
                <input
                  value={texto}
                  onChange={(e) => setTexto(e.target.value)}
                  placeholder={t('Mensagem para {nome}...', { nome: primeiroNome(conversaAberta.usuario.nome) })}
                  maxLength={1000}
                  aria-label={t('Escrever mensagem')}
                />
                <button type="submit" disabled={enviando || texto.trim() === ''}>
                  {t('Enviar')}
                </button>
              </form>
            </div>
          )}
        </div>
      )}
    </section>
  )
}

export default ChatPage
