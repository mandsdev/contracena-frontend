import HeartIcon from './HeartIcon.tsx'

export type Movie = {
  id?: number
  type?: 'filme' | 'serie'
  posterUrl: string
  title: string
  description: string
  genres: string[]
  rating?: number
  year?: string
}

type MovieCardProps = {
  movie: Movie
  tag?: string
  isFavorite?: boolean
  onToggleFavorite?: (movie: Movie) => void
  onOpen?: (movie: Movie) => void
}

function MovieCard({ movie, tag, isFavorite = false, onToggleFavorite, onOpen }: MovieCardProps) {
  const etiqueta =
    tag ??
    [movie.type === 'serie' ? 'Série' : null, movie.genres[0], movie.year].filter(Boolean).join(' · ')

  return (
    <article
      className={onOpen ? 'movie-card clickable' : 'movie-card'}
      onClick={() => onOpen?.(movie)}
      onKeyDown={(e) => {
        if (onOpen && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault()
          onOpen(movie)
        }
      }}
      tabIndex={onOpen ? 0 : undefined}
      role={onOpen ? 'button' : undefined}
      aria-label={onOpen ? `Ver detalhes de ${movie.title}` : undefined}
    >
      <div className="movie-poster">
        <img src={movie.posterUrl} alt={movie.title} loading="lazy" />

        {onToggleFavorite && (
          <button
            className={isFavorite ? 'favorite-button active' : 'favorite-button'}
            onClick={(e) => {
              e.stopPropagation()
              onToggleFavorite(movie)
            }}
            onKeyDown={(e) => e.stopPropagation()}
            aria-label={isFavorite ? 'Tirar dos favoritos' : 'Favoritar'}
          >
            <HeartIcon filled={isFavorite} />
          </button>
        )}
      </div>
      <h3>{etiqueta}</h3>
      <h2>{movie.title}</h2>
      <p>{movie.description}</p>
    </article>
  )
}

export default MovieCard
