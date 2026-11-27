import { useEffect, useRef, useState } from 'react'
import { useArrastarParaRolar } from '../hooks/useArrastarParaRolar.ts'

type GenreFilterProps = {
  genres: string[]
  selected: string
  onSelect: (genre: string) => void
  busca: string
  onBuscaChange: (texto: string) => void
}

function GenreFilter({ genres, selected, onSelect, busca, onBuscaChange }: GenreFilterProps) {
  const listRef = useRef<HTMLDivElement>(null)
  const [podeVoltar, setPodeVoltar] = useState(false)
  const [podeAvancar, setPodeAvancar] = useState(false)
  useArrastarParaRolar(listRef)

  function atualizarSetas() {
    const lista = listRef.current
    if (!lista) return
    setPodeVoltar(lista.scrollLeft > 0)
    setPodeAvancar(lista.scrollLeft + lista.clientWidth < lista.scrollWidth - 1)
  }

  useEffect(() => {
    atualizarSetas()
    window.addEventListener('resize', atualizarSetas)
    return () => window.removeEventListener('resize', atualizarSetas)
  }, [genres])

  useEffect(() => {
    const ativo = listRef.current?.querySelector('.filter-chip.active')
    ativo?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' })
  }, [selected])

  function rolar(direcao: number) {
    const lista = listRef.current
    if (!lista) return
    lista.scrollBy({ left: direcao * lista.clientWidth * 0.7, behavior: 'smooth' })
  }

  function subirAteOFiltro() {
    const filtro = document.querySelector('.genre-filter')
    if (filtro && filtro.getBoundingClientRect().top < 0) {
      filtro.scrollIntoView({ behavior: 'smooth' })
    }
  }

  function escolher(genre: string) {
    onBuscaChange('')
    onSelect(genre)
    subirAteOFiltro()
  }

  return (
    <nav className="genre-filter" aria-label="Filtrar filmes">
      <div className="filter-search">
        <input
          type="search"
          value={busca}
          onChange={(e) => {
            onBuscaChange(e.target.value)
            subirAteOFiltro()
          }}
          placeholder="Buscar filme..."
          aria-label="Buscar filme pelo nome"
        />
        {busca && (
          <button className="filter-search-clear" onClick={() => onBuscaChange('')} aria-label="Limpar busca">
            ×
          </button>
        )}
      </div>

      <div
        className={podeAvancar ? 'genre-filter-list tem-mais' : 'genre-filter-list'}
        ref={listRef}
        onScroll={atualizarSetas}
      >
        {genres.map((genre) => (
          <button
            key={genre}
            className={genre === selected && !busca ? 'filter-chip active' : 'filter-chip'}
            aria-pressed={genre === selected && !busca}
            onClick={() => escolher(genre)}
          >
            {genre}
          </button>
        ))}
      </div>

      {(podeVoltar || podeAvancar) && (
        <div className="filter-arrows">
          <button
            className="filter-arrow"
            onClick={() => rolar(-1)}
            disabled={!podeVoltar}
            aria-label="Ver gêneros anteriores"
          >
            ‹
          </button>
          <button
            className="filter-arrow"
            onClick={() => rolar(1)}
            disabled={!podeAvancar}
            aria-label="Ver mais gêneros"
          >
            ›
          </button>
        </div>
      )}
    </nav>
  )
}

export default GenreFilter
