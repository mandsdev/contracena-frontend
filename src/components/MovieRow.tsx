import { useCallback, useEffect, useRef, useState } from 'react'
import MovieCard from './MovieCard.tsx'
import { useArrastarParaRolar } from '../hooks/useArrastarParaRolar.ts'
import type { Movie } from './MovieCard.tsx'
import { useIdioma } from '../i18n/useIdioma.ts'

type MovieRowProps = {
  title: string
  movies: Movie[]
  tag?: string
  favorites?: string[]
  onToggleFavorite?: (movie: Movie) => void
  onOpen?: (movie: Movie) => void
}

function MovieRow({ title, movies, tag, favorites = [], onToggleFavorite, onOpen }: MovieRowProps) {
  const { t } = useIdioma()
  const listRef = useRef<HTMLDivElement>(null)
  const [podeVoltar, setPodeVoltar] = useState(false)
  const [podeAvancar, setPodeAvancar] = useState(false)
  useArrastarParaRolar(listRef)

  const atualizarSetas = useCallback(() => {
    const lista = listRef.current
    if (!lista) return
    setPodeVoltar(lista.scrollLeft > 4)
    setPodeAvancar(lista.scrollLeft + lista.clientWidth < lista.scrollWidth - 4)
  }, [])

  useEffect(() => {
    atualizarSetas()
    window.addEventListener('resize', atualizarSetas)
    return () => window.removeEventListener('resize', atualizarSetas)
  }, [movies, atualizarSetas])

  function rolar(direcao: number) {
    const lista = listRef.current
    if (!lista) return
    lista.scrollBy({ left: direcao * lista.clientWidth * 0.8, behavior: 'smooth' })
  }

  return (
    <section className="movie-category">
      <h2 className="category-title">{title}</h2>

      <div className="row-wrapper">
        <button
          className="row-arrow left"
          onClick={() => rolar(-1)}
          disabled={!podeVoltar}
          aria-label={t('Voltar em {titulo}', { titulo: title })}
        >
          ‹
        </button>

        <div className="movie-list" ref={listRef} onScroll={atualizarSetas}>
          {movies.map((movie) => (
            <MovieCard
              key={movie.id ?? movie.title}
              movie={movie}
              tag={tag}
              isFavorite={favorites.includes(movie.title)}
              onToggleFavorite={onToggleFavorite}
              onOpen={onOpen}
            />
          ))}
        </div>

        <button
          className="row-arrow right"
          onClick={() => rolar(1)}
          disabled={!podeAvancar}
          aria-label={t('Avançar em {titulo}', { titulo: title })}
        >
          ›
        </button>
      </div>
    </section>
  )
}

export default MovieRow
