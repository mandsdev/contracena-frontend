import { useEffect, useState } from 'react'
import type { Movie } from './MovieCard.tsx'
import { buscarDetalhes } from '../api.ts'
import HeartIcon from './HeartIcon.tsx'
import type { MovieDetails } from '../api.ts'

type MovieModalProps = {
  movie: Movie
  isFavorite: boolean
  onToggleFavorite: (movie: Movie) => void
  onClose: () => void
  onAssistirJunto?: (movie: Movie) => Promise<void>
}

function formatarDuracao(minutos?: number | null) {
  if (!minutos) return ''
  const horas = Math.floor(minutos / 60)
  const resto = minutos % 60
  return horas > 0 ? `${horas}h ${resto}min` : `${resto}min`
}

function MovieModal({ movie, isFavorite, onToggleFavorite, onClose, onAssistirJunto }: MovieModalProps) {
  const [resultado, setResultado] = useState<{ id: number; detalhes: MovieDetails | null; erro: boolean } | null>(
    null,
  )
  const doFilmeAtual = resultado !== null && resultado.id === movie.id ? resultado : null
  const detalhes = doFilmeAtual?.detalhes ?? null
  const erro = doFilmeAtual?.erro ?? false
  const [abrindoSessao, setAbrindoSessao] = useState(false)
  const [erroSessao, setErroSessao] = useState('')

  async function assistirJunto() {
    if (!onAssistirJunto || abrindoSessao) return
    setAbrindoSessao(true)
    setErroSessao('')
    try {
      await onAssistirJunto(movie)
    } catch (falha) {
      setErroSessao(falha instanceof Error ? falha.message : 'Não consegui abrir a sessão.')
      setAbrindoSessao(false)
    }
  }

  useEffect(() => {
    const id = movie.id
    if (id === undefined) return
    let atual = true
    buscarDetalhes(id)
      .then((dados) => {
        if (atual) setResultado({ id, detalhes: dados, erro: false })
      })
      .catch(() => {
        if (atual) setResultado({ id, detalhes: null, erro: true })
      })
    return () => {
      atual = false
    }
  }, [movie.id])

  useEffect(() => {
    function aoApertarTecla(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', aoApertarTecla)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', aoApertarTecla)
      document.body.style.overflow = ''
    }
  }, [onClose])

  const filme = detalhes ?? movie
  const ano = filme.year
  const generos = [filme.type === 'serie' ? 'Série' : null, ...filme.genres].filter(Boolean).join(' · ')
  const temporadas = detalhes?.seasons
    ? `${detalhes.seasons} ${detalhes.seasons === 1 ? 'temporada' : 'temporadas'}`
    : ''
  const duracao = formatarDuracao(detalhes?.runtime) || temporadas
  const nota = filme.rating ? `★ ${filme.rating.toFixed(1)}` : ''
  const linhaInfo = [ano, duracao, nota].filter(Boolean).join('  ·  ')

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-label={filme.title}
        onClick={(e) => e.stopPropagation()}
      >
        <button className="modal-close" onClick={onClose} aria-label="Fechar">
          ×
        </button>

        <img className="modal-poster" src={filme.posterUrl} alt={filme.title} />

        <div className="modal-info">
          {generos && <p className="modal-genres">{generos}</p>}
          <h2 className="modal-title">{filme.title}</h2>
          {linhaInfo && <p className="modal-meta">{linhaInfo}</p>}

          <p className="modal-description">{filme.description}</p>

          {detalhes && detalhes.directors.length > 0 && (
            <p className="modal-directors">
              <span>{detalhes.directorsLabel}</span> {detalhes.directors.join(', ')}
            </p>
          )}

          <h3 className="modal-section-title">Elenco principal</h3>

          {!detalhes && !erro && <p className="modal-status">Carregando elenco...</p>}
          {erro && <p className="modal-status">Não consegui carregar o elenco agora.</p>}

          {detalhes && (
            <ul className="modal-cast">
              {detalhes.cast.map((ator) => (
                <li key={ator.name} className="modal-actor">
                  {ator.name}
                </li>
              ))}
            </ul>
          )}

          {detalhes && (
            <>
              <h3 className="modal-section-title">Onde assistir</h3>
              {detalhes.watch ? (
                <div className="modal-watch">
                  {(
                    [
                      ['Assinatura', detalhes.watch.assinatura],
                      ['Aluguel', detalhes.watch.aluguel],
                      ['Compra', detalhes.watch.compra],
                    ] as const
                  )
                    .filter(([, provedores]) => provedores.length > 0)
                    .map(([rotulo, provedores]) => (
                      <div key={rotulo} className="modal-watch-grupo">
                        <span className="modal-watch-rotulo">{rotulo}</span>
                        <ul>
                          {provedores.map((provedor) => (
                            <li key={provedor.nome} title={provedor.nome}>
                              {provedor.logoUrl ? (
                                <img src={provedor.logoUrl} alt={provedor.nome} />
                              ) : (
                                <span>{provedor.nome}</span>
                              )}
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  {detalhes.watch.link && (
                    <a className="modal-watch-link" href={detalhes.watch.link} target="_blank" rel="noreferrer">
                      Ver todas as opções
                    </a>
                  )}
                  <p className="modal-watch-credito">Dados de streaming: JustWatch</p>
                </div>
              ) : (
                <p className="modal-status">Não encontramos onde assistir no Brasil agora.</p>
              )}
            </>
          )}

          <button
            className={isFavorite ? 'modal-favorite active' : 'modal-favorite'}
            onClick={() => onToggleFavorite(filme)}
          >
            <HeartIcon filled={isFavorite} />
            {isFavorite ? 'Na sua lista' : 'Adicionar à sua lista'}
          </button>

          {onAssistirJunto && movie.id !== undefined && (
            <>
              <button className="modal-favorite modal-junto" onClick={assistirJunto} disabled={abrindoSessao}>
                {abrindoSessao ? 'Abrindo sessão...' : 'Assistir trailer junto'}
              </button>
              {erroSessao && <p className="modal-status">{erroSessao}</p>}
            </>
          )}
        </div>
      </div>
    </div>
  )
}

export default MovieModal
