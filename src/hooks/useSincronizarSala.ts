import { useCallback, useEffect, useRef, useState } from 'react'
import { enviarTempoReal, ouvirTempoReal } from '../api.ts'
import type { EstadoDaSala } from '../api.ts'
import type { ControleDoPlayer, EventoDoPlayer } from '../components/PlayerDaSala.tsx'
import { traduzirTexto } from '../i18n/traduzir.ts'

const TOLERANCIA = 1.5
const TOLERANCIA_DURANTE_O_VIDEO = 2.5
const TEMPO_IGNORANDO = 1200

export function formatarTempo(segundos: number) {
  const total = Math.max(0, Math.floor(segundos))
  const h = Math.floor(total / 3600)
  const m = Math.floor((total % 3600) / 60)
  const s = total % 60
  const mm = String(m).padStart(h > 0 ? 2 : 1, '0')
  const ss = String(s).padStart(2, '0')
  return h > 0 ? `${h}:${mm}:${ss}` : `${mm}:${ss}`
}

type Leitura = { tempo: number; quando: number; situacao: 'tocando' | 'carregando' | 'parado' }

export function useSincronizarSala(
  salaId: string,
  usuarioId: number,
  inicial: { estado: EstadoDaSala; agora: number },
) {
  const controle = useRef<ControleDoPlayer | null>(null)
  const estado = useRef<EstadoDaSala>(inicial.estado)
  const diferencaDoRelogio = useRef(0)
  const agoraNoServidor = inicial.agora

  useEffect(() => {
    diferencaDoRelogio.current = agoraNoServidor - Date.now()
  }, [agoraNoServidor])
  const ignorarAte = useRef(0)
  const entrou = useRef(false)
  const ultimaLeitura = useRef<Leitura | null>(null)

  const [precisaEntrar, setPrecisaEntrar] = useState(true)
  const [semSom, setSemSom] = useState(false)
  const [aviso, setAviso] = useState('')

  const posicaoEsperada = useCallback(() => {
    const e = estado.current
    if (!e.tocando) return e.posicao
    return e.posicao + (Date.now() + diferencaDoRelogio.current - e.atualizadoEm) / 1000
  }, [])

  const conferirSeTocou = useCallback(() => {
    setTimeout(() => {
      const c = controle.current
      if (!c || !estado.current.tocando) return
      if (c.situacao() === 'parado') {
        c.silenciar(true)
        c.tocar()
        setSemSom(true)
      } else if (c.estaSilenciado()) {
        setSemSom(true)
      }
    }, 1500)
  }, [])

  const obedecer = useCallback(() => {
    const c = controle.current
    if (!c || !entrou.current) return
    ignorarAte.current = Date.now() + TEMPO_IGNORANDO
    ultimaLeitura.current = null

    const alvo = posicaoEsperada()
    if (Math.abs(c.tempoAtual() - alvo) > TOLERANCIA) c.irPara(alvo)

    if (estado.current.tocando && c.situacao() === 'parado') {
      c.tocar()
      conferirSeTocou()
    } else if (!estado.current.tocando && c.situacao() !== 'parado') {
      c.pausar()
    }
  }, [posicaoEsperada, conferirSeTocou])

  const enviar = useCallback(
    (acao: 'play' | 'pause' | 'seek', posicao: number) => {
      const tocando = acao === 'play' || (acao === 'seek' && estado.current.tocando)
      estado.current = { tocando, posicao, atualizadoEm: Date.now() + diferencaDoRelogio.current }
      enviarTempoReal({ tipo: 'sala:controle', sala: salaId, acao, posicao })
    },
    [salaId],
  )

  useEffect(() => {
    let temporizadorDoAviso: ReturnType<typeof setTimeout> | undefined
    const parar = ouvirTempoReal(
      (msg) => {
        if (msg.tipo !== 'sala:estado' || msg.sala !== salaId) return
        estado.current = msg.estado
        diferencaDoRelogio.current = msg.agora - Date.now()
        obedecer()

        if (msg.por && msg.por.id !== usuarioId && msg.acao) {
          const nome = msg.por.nome.replace(' (teste)', '').split(' ')[0]
          const frase = { play: '{nome} deu play em {tempo}', pause: '{nome} pausou em {tempo}', seek: '{nome} pulou para {tempo}' }[
            msg.acao
          ]
          setAviso(traduzirTexto(frase, { nome, tempo: formatarTempo(msg.estado.posicao) }))
          clearTimeout(temporizadorDoAviso)
          temporizadorDoAviso = setTimeout(() => setAviso(''), 4000)
        }
      },
      () => enviarTempoReal({ tipo: 'sala:entrar', sala: salaId }),
    )
    return () => {
      enviarTempoReal({ tipo: 'sala:sair', sala: salaId })
      clearTimeout(temporizadorDoAviso)
      parar()
    }
  }, [salaId, usuarioId, obedecer])

  useEffect(() => {
    const intervalo = setInterval(() => {
      const c = controle.current
      if (!c || !entrou.current) return

      const agora = Date.now()
      const leitura: Leitura = { tempo: c.tempoAtual(), quando: agora, situacao: c.situacao() }
      const anterior = ultimaLeitura.current
      ultimaLeitura.current = leitura
      if (agora < ignorarAte.current || !anterior) return

      const mesmaSituacao = anterior.situacao === leitura.situacao && leitura.situacao !== 'carregando'
      if (mesmaSituacao) {
        const passou = leitura.situacao === 'tocando' ? (agora - anterior.quando) / 1000 : 0
        if (Math.abs(leitura.tempo - (anterior.tempo + passou)) > 2) {
          enviar('seek', leitura.tempo)
          return
        }
      }

      if (
        estado.current.tocando &&
        leitura.situacao === 'tocando' &&
        Math.abs(leitura.tempo - posicaoEsperada()) > TOLERANCIA_DURANTE_O_VIDEO
      ) {
        obedecer()
      }
    }, 500)
    return () => clearInterval(intervalo)
  }, [enviar, obedecer, posicaoEsperada])

  const aoPronto = useCallback(
    (novo: ControleDoPlayer) => {
      controle.current = novo
      obedecer()
    },
    [obedecer],
  )

  const aoEvento = useCallback(
    (evento: EventoDoPlayer) => {
      const c = controle.current
      if (!c || !entrou.current || Date.now() < ignorarAte.current) return
      const tempo = c.tempoAtual()
      if (evento === 'play' && estado.current.tocando && Math.abs(tempo - posicaoEsperada()) < TOLERANCIA) return
      if (evento === 'pause' && !estado.current.tocando && Math.abs(tempo - estado.current.posicao) < TOLERANCIA) return
      enviar(evento, tempo)
      ultimaLeitura.current = null
    },
    [enviar, posicaoEsperada],
  )

  const entrar = useCallback(() => {
    entrou.current = true
    setPrecisaEntrar(false)
    obedecer()
  }, [obedecer])

  const ativarSom = useCallback(() => {
    controle.current?.silenciar(false)
    setSemSom(false)
  }, [])

  return { aoPronto, aoEvento, entrar, precisaEntrar, semSom, ativarSom, aviso }
}
