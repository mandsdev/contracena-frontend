
export type PlayerDoYoutube = {
  playVideo: () => void
  pauseVideo: () => void
  seekTo: (segundos: number, permitirBuscarAlemDoCarregado: boolean) => void
  getCurrentTime: () => number
  getPlayerState: () => number
  mute: () => void
  unMute: () => void
  isMuted: () => boolean
  destroy: () => void
}

type OpcoesDoPlayer = {
  videoId: string
  width?: string
  height?: string
  playerVars?: Record<string, string | number>
  events?: {
    onReady?: () => void
    onStateChange?: (evento: { data: number }) => void
    onError?: (evento: { data: number }) => void
  }
}

type ApiDoYoutube = {
  Player: new (elemento: HTMLElement, opcoes: OpcoesDoPlayer) => PlayerDoYoutube
}

declare global {
  interface Window {
    YT?: ApiDoYoutube
    onYouTubeIframeAPIReady?: () => void
  }
}

export const ESTADO_DO_YOUTUBE = {
  naoComecou: -1,
  terminou: 0,
  tocando: 1,
  pausado: 2,
  carregando: 3,
  pronto: 5,
} as const

let carregando: Promise<ApiDoYoutube> | null = null

export function carregarApiDoYoutube() {
  if (window.YT?.Player) return Promise.resolve(window.YT)
  if (carregando) return carregando

  carregando = new Promise<ApiDoYoutube>((resolve, reject) => {
    const anterior = window.onYouTubeIframeAPIReady
    window.onYouTubeIframeAPIReady = () => {
      anterior?.()
      if (window.YT) resolve(window.YT)
    }
    const script = document.createElement('script')
    script.src = 'https://www.youtube.com/iframe_api'
    script.async = true
    script.onerror = () => {
      carregando = null
      reject(new Error('Não consegui carregar o player do YouTube. Confira sua internet.'))
    }
    document.head.appendChild(script)
  })
  return carregando
}

export function mensagemDeErroDoYoutube(codigo: number) {
  if (codigo === 101 || codigo === 150) return 'O dono desse vídeo não deixa ele passar fora do YouTube.'
  if (codigo === 100) return 'Esse vídeo foi removido ou é privado.'
  if (codigo === 2) return 'O link desse vídeo parece estar errado.'
  return 'O YouTube não conseguiu tocar esse vídeo.'
}
