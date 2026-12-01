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
  Música: ['Music & Musicals', 'Música y musicales'],
  Romance: ['Romance', 'Romance'],
  Terror: ['Horror', 'Terror'],
  Thriller: ['Thriller', 'Suspense'],
  Todos: ['All', 'Todos'],
}

const NOMES_EM_PORTUGUES: Record<string, string> = {
  'Cinema TV': 'Filmes para TV',
  Música: 'Música e musicais',
  Thriller: 'Suspense',
}

export function nomeDoGenero(genero: string, idioma: Idioma) {
  if (idioma === 'pt') return NOMES_EM_PORTUGUES[genero] ?? genero
  const traducao = GENEROS[genero]
  if (!traducao) return genero
  return idioma === 'en' ? traducao[0] : traducao[1]
}
