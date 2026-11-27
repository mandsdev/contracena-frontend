const NOMES_CATEGORIAS: Record<string, string> = {
  Animação: 'Animações para todas as idades',
  Aventura: 'Aventuras épicas',
  Ação: 'Ação sem pausa',
  'Cinema TV': 'Feitos para a TV',
  Comédia: 'Para rir até chorar',
  Crime: 'Crimes e investigações',
  Documentário: 'Histórias reais',
  Drama: 'Dramas que emocionam',
  Família: 'Para ver em família',
  Fantasia: 'Mundos fantásticos',
  Faroeste: 'Velho Oeste',
  'Ficção científica': 'Viagens ao futuro',
  Guerra: 'No campo de batalha',
  História: 'Grandes momentos da história',
  Mistério: 'Mistérios para desvendar',
  Música: 'Movidos a música',
  Romance: 'Para se apaixonar',
  Terror: 'Para ver de luz acesa',
  Thriller: 'Suspense de roer as unhas',
}

export function nomeCategoria(genero: string) {
  return NOMES_CATEGORIAS[genero] ?? genero
}
