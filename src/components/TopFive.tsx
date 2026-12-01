import { useRef } from 'react'
import type { Movie } from './MovieCard.tsx'
import { useArrastarParaRolar } from '../hooks/useArrastarParaRolar.ts'
import { useIdioma } from '../i18n/useIdioma.ts'

type TopFiveProps = {
  movies: Movie[]
  onOpen?: (movie: Movie) => void
}

function TopFive({ movies, onOpen }: TopFiveProps) {
  const { t } = useIdioma()
  const listaRef = useRef<HTMLOListElement>(null)
  useArrastarParaRolar(listaRef)

  return (
    <section className="top-five">
      <h2 className="category-title">{t('Top 5 da semana')}</h2>

      <ol className="top-five-list" ref={listaRef}>
        {movies.map((movie, i) => (
          <li key={movie.id ?? movie.title} className="top-five-item">
            <span className="top-five-number">{i + 1}</span>
            <button
              className="top-five-poster"
              onClick={() => onOpen?.(movie)}
              aria-label={t('Ver detalhes de {titulo}', { titulo: movie.title })}
            >
              <img src={movie.posterUrl} alt={movie.title} />
            </button>
            <p className="top-five-title">{movie.title}</p>
          </li>
        ))}
      </ol>
    </section>
  )
}

export default TopFive
