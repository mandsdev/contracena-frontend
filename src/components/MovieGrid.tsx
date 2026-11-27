import MovieCard from './MovieCard.tsx'
import type { Movie } from './MovieCard.tsx'

type MovieGridProps = {
  title: string
  movies: Movie[]
  favorites?: string[]
  onToggleFavorite?: (movie: Movie) => void
}

function MovieGrid({ title, movies, favorites = [], onToggleFavorite }: MovieGridProps) {
  return (
    <section className="movie-category">
      <h2 className="category-title">{title}</h2>

      <div className="movie-grid">
        {movies.map((movie) => (
          <MovieCard
            key={movie.id ?? movie.title}
            movie={movie}
            isFavorite={favorites.includes(movie.title)}
            onToggleFavorite={onToggleFavorite}
          />
        ))}
      </div>
    </section>
  )
}

export default MovieGrid
