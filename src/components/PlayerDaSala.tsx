import { useEffect, useRef, useState } from 'react'
import { ESTADO_DO_YOUTUBE, carregarApiDoYoutube, mensagemDeErroDoYoutube } from '../utils/youtube.ts'
import type { PlayerDoYoutube } from '../utils/youtube.ts'
import { traduzirTexto } from '../i18n/traduzir.ts'

export type ControleDoPlayer = {
  tocar: () => void
  pausar: () => void
  irPara: (segundos: number) => void
  tempoAtual: () => number
  situacao: () => 'tocando' | 'carregando' | 'parado'
  silenciar: (silenciado: boolean) => void
  estaSilenciado: () => boolean
}

export type EventoDoPlayer = 'play' | 'pause'

type PlayerDaSalaProps = {
  fonte: 'youtube' | 'drive'
  videoId: string
  onPronto: (controle: ControleDoPlayer) => void
  onEvento: (evento: EventoDoPlayer) => void
}

function PlayerDoYoutubeNaSala({ videoId, onPronto, onEvento }: Omit<PlayerDaSalaProps, 'fonte'>) {
  const lugarRef = useRef<HTMLDivElement>(null)
  const [erro, setErro] = useState('')
  const callbacks = useRef({ onPronto, onEvento })

  useEffect(() => {
    callbacks.current = { onPronto, onEvento }
  })

  useEffect(() => {
    let player: PlayerDoYoutube | null = null
    let cancelado = false

    carregarApiDoYoutube()
      .then((YT) => {
        if (cancelado || !lugarRef.current) return
        const alvo = document.createElement('div')
        lugarRef.current.replaceChildren(alvo)
        const criado = new YT.Player(alvo, {
          videoId,
          host: 'https://www.youtube-nocookie.com',
          width: '100%',
          height: '100%',
          playerVars: { playsinline: 1, rel: 0, modestbranding: 1, origin: window.location.origin },
          events: {
            onReady: () => {
              if (cancelado) return
              player = criado
              callbacks.current.onPronto({
                tocar: () => criado.playVideo(),
                pausar: () => criado.pauseVideo(),
                irPara: (segundos) => criado.seekTo(segundos, true),
                tempoAtual: () => criado.getCurrentTime() || 0,
                situacao: () => {
                  const estado = criado.getPlayerState()
                  if (estado === ESTADO_DO_YOUTUBE.tocando) return 'tocando'
                  if (estado === ESTADO_DO_YOUTUBE.carregando) return 'carregando'
                  return 'parado'
                },
                silenciar: (silenciado) => (silenciado ? criado.mute() : criado.unMute()),
                estaSilenciado: () => criado.isMuted(),
              })
            },
            onStateChange: ({ data }) => {
              if (data === ESTADO_DO_YOUTUBE.tocando) callbacks.current.onEvento('play')
              if (data === ESTADO_DO_YOUTUBE.pausado) callbacks.current.onEvento('pause')
            },
            onError: ({ data }) => setErro(mensagemDeErroDoYoutube(data)),
          },
        })
        player = criado
      })
      .catch((falha: Error) => setErro(falha.message))

    return () => {
      cancelado = true
      player?.destroy()
    }
  }, [videoId])

  return (
    <>
      <div className="player-lugar" ref={lugarRef} />
      {erro && <p className="player-erro">{erro}</p>}
    </>
  )
}

function PlayerDoDriveNaSala({ videoId, onPronto, onEvento }: Omit<PlayerDaSalaProps, 'fonte'>) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [erro, setErro] = useState('')
  const callbacks = useRef({ onPronto, onEvento })

  useEffect(() => {
    callbacks.current = { onPronto, onEvento }
  })

  const endereco = `https://drive.usercontent.google.com/download?id=${encodeURIComponent(videoId)}&export=download&confirm=t`

  useEffect(() => {
    const video = videoRef.current
    if (!video) return
    const tocarDeVerdade = () => {
      video.play().catch(() => {
        video.muted = true
        video.play().catch(() => {})
      })
    }
    callbacks.current.onPronto({
      tocar: tocarDeVerdade,
      pausar: () => video.pause(),
      irPara: (segundos) => {
        video.currentTime = segundos
      },
      tempoAtual: () => video.currentTime || 0,
      situacao: () => {
        if (video.paused || video.ended) return 'parado'
        return video.readyState >= 3 ? 'tocando' : 'carregando'
      },
      silenciar: (silenciado) => {
        video.muted = silenciado
      },
      estaSilenciado: () => video.muted,
    })
  }, [videoId])

  return (
    <>
      <video
        ref={videoRef}
        className="player-video"
        src={endereco}
        controls
        playsInline
        preload="metadata"
        onPlay={() => callbacks.current.onEvento('play')}
        onPause={() => callbacks.current.onEvento('pause')}
        onError={() =>
          setErro(
            traduzirTexto(
              'O Drive não liberou esse vídeo. Confere se ele está aberto para "qualquer pessoa com o link". Se for um arquivo muito grande, o Google às vezes segura por algumas horas.',
            ),
          )
        }
      />
      {erro && <p className="player-erro">{erro}</p>}
    </>
  )
}

function PlayerDaSala({ fonte, ...resto }: PlayerDaSalaProps) {
  return (
    <div className="player">
      {fonte === 'youtube' ? (
        <PlayerDoYoutubeNaSala key={resto.videoId} {...resto} />
      ) : (
        <PlayerDoDriveNaSala key={resto.videoId} {...resto} />
      )}
    </div>
  )
}

export default PlayerDaSala
