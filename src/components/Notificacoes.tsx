import { useEffect, useRef, useState } from 'react'
import { ouvirTempoReal } from '../api.ts'
import type { Pessoa, Usuario } from '../api.ts'
import Avatar from './Avatar.tsx'
import { useIdioma } from '../i18n/useIdioma.ts'

type Notificacao = {
  chave: string
  tipo: 'mensagem' | 'match'
  pessoa: Pessoa
  texto: string
  quantidade: number
}

type NotificacoesProps = {
  usuario: Usuario
  naTelaDeConversas: boolean
  onAbrirConversa: (usuarioId: number) => void
  onMensagemNova: () => void
}

const TEMPO_NA_TELA = { mensagem: 8000, match: 14000 }
const MAXIMO_NA_TELA = 3

function primeiroNome(nome: string) {
  return nome.replace(' (teste)', '').split(' ')[0]
}

function Notificacoes({ usuario, naTelaDeConversas, onAbrirConversa, onMensagemNova }: NotificacoesProps) {
  const { t } = useIdioma()
  const [avisos, setAvisos] = useState<Notificacao[]>([])
  const naConversas = useRef(naTelaDeConversas)
  const aoChegarMensagem = useRef(onMensagemNova)
  const timers = useRef(new Map<string, ReturnType<typeof setTimeout>>())

  useEffect(() => {
    naConversas.current = naTelaDeConversas
    aoChegarMensagem.current = onMensagemNova
  })

  useEffect(() => {
    const ativos = timers.current
    return () => {
      ativos.forEach((timer) => clearTimeout(timer))
      ativos.clear()
    }
  }, [])

  function fechar(chave: string) {
    clearTimeout(timers.current.get(chave))
    timers.current.delete(chave)
    setAvisos((lista) => lista.filter((aviso) => aviso.chave !== chave))
  }

  useEffect(() => {
    function mostrar(nova: Omit<Notificacao, 'quantidade'>) {
      setAvisos((lista) => {
        const anterior = lista.find((aviso) => aviso.chave === nova.chave)
        const atualizada = { ...nova, quantidade: anterior && nova.tipo === 'mensagem' ? anterior.quantidade + 1 : 1 }
        const resto = lista.filter((aviso) => aviso.chave !== nova.chave)
        return [atualizada, ...resto].slice(0, MAXIMO_NA_TELA)
      })
      clearTimeout(timers.current.get(nova.chave))
      timers.current.set(
        nova.chave,
        setTimeout(() => {
          timers.current.delete(nova.chave)
          setAvisos((lista) => lista.filter((aviso) => aviso.chave !== nova.chave))
        }, TEMPO_NA_TELA[nova.tipo]),
      )
    }

    return ouvirTempoReal((aviso) => {
      if (aviso.tipo === 'mensagem' && !aviso.mensagem.minha && aviso.de) {
        aoChegarMensagem.current()
        if (naConversas.current) return
        mostrar({ chave: `mensagem-${aviso.conversaCom}`, tipo: 'mensagem', pessoa: aviso.de, texto: aviso.mensagem.texto })
      }
      if (aviso.tipo === 'match') {
        mostrar({
          chave: `match-${aviso.pessoa.id}`,
          tipo: 'match',
          pessoa: aviso.pessoa,
          texto: '',
        })
      }
    })
  }, [usuario.id])

  if (avisos.length === 0) return null

  return (
    <div className="notificacoes" role="status" aria-live="polite">
      {avisos.map((aviso) => {
        const nome = primeiroNome(aviso.pessoa.nome)
        return (
          <div key={aviso.chave} className={`notificacao notificacao-${aviso.tipo}`}>
            <Avatar nome={aviso.pessoa.nome} fotoUrl={aviso.pessoa.fotoUrl} tamanho={42} />
            <div className="notificacao-texto">
              <p className="notificacao-titulo">
                {aviso.tipo === 'match'
                  ? t('{nome} deu match com você!', { nome })
                  : aviso.quantidade > 1
                    ? t('{n} mensagens novas de {nome}', { n: aviso.quantidade, nome })
                    : t('Nova mensagem de {nome}', { nome })}
              </p>
              <p className="notificacao-previa">
                {aviso.tipo === 'match' ? t('Agora vocês podem conversar. Que tal puxar assunto?') : aviso.texto}
              </p>
            </div>
            <div className="notificacao-acoes">
              <button
                className="notificacao-botao"
                onClick={() => {
                  fechar(aviso.chave)
                  onAbrirConversa(aviso.pessoa.id)
                }}
              >
                {aviso.tipo === 'match' ? t('Conversar') : t('Responder')}
              </button>
              <button className="notificacao-fechar" onClick={() => fechar(aviso.chave)} aria-label={t('Fechar aviso')}>
                ×
              </button>
            </div>
          </div>
        )
      })}
    </div>
  )
}

export default Notificacoes
