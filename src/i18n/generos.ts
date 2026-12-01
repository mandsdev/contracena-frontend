import type { Idioma } from './idioma.ts'

const GENEROS: Record<string, [string, string]> = {
  Ação: ['Action', 'Acción'],
  Aventura: ['Adventure', 'Aventura'],
  Animação: ['Animation', 'Animación'],
  'Cinema TV': ['TV Movie', 'Película de TV'],
  Comédia: ['Comedy', 'Comedia'],
  Crime: ['Crime', 'Crimen'],
  Documentário: ['Documentary', 'Documental'],
  Drama: ['Drama', 'Drama'],
  Família: ['Family', 'Familia'],
  Fantasia: ['Fantasy', 'Fantasía'],
  Faroeste: ['Western', 'Western'],
  'Ficção científica': ['Science Fiction', 'Ciencia ficción'],
  Guerra: ['War', 'Bélica'],
  História: ['History', 'Historia'],
  Mistério: ['Mystery', 'Misterio'],
  Música: ['Music', 'Música'],
  Romance: ['Romance', 'Romance'],
  Terror: ['Horror', 'Terror'],
  Thriller: ['Thriller', 'Suspense'],
  Todos: ['All', 'Todos'],
}

export function nomeDoGenero(genero: string, idioma: Idioma) {
  if (idioma === 'pt') return genero
  const traducao = GENEROS[genero]
  if (!traducao) return genero
  return idioma === 'en' ? traducao[0] : traducao[1]
}
