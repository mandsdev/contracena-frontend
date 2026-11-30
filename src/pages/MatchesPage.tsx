import { useEffect, useState } from 'react'
import { buscarMatches, darMatch, desfazerMatch } from '../api.ts'
import type { Match, Usuario } from '../api.ts'
import type { Movie } from '../components/MovieCard.tsx'
import Avatar from '../components/Avatar.tsx'
import './MatchesPage.css'

type MatchesPageProps = {
  usuario: Usuario
  totalFavoritos: number
  onOpen: (movie: Movie) => void
  onIrParaCatalogo: () => void
  onConversar: (usuarioId: number) => void
  onVerPerfil: (usuarioId: number) => void
}

function MatchesPage({
  usuario,
  totalFavoritos,
  onOpen,
  onIrParaCatalogo,
  onConversar,
  onVerPerfil,
}: MatchesPageProps) {
  const [matches, setMatches] = useState<Match[]>([])
  const chaveDaBusca = `${usuario.id}-${totalFavoritos}`
  const [carga, setCarga] = useState<{ chave: string; status: 'pronto' | 'erro' } | null>(null)
  const status = carga?.chave === chaveDaBusca ? carga.status : 'carregando'
  const [novoMatch, setNovoMatch] = useState<string | null>(null)
  const [enviando, setEnviando] = useState<number | null>(null)

  function atualizar(usuarioId: number, mudancas: Partial<Match>) {
    setMatches((lista) => lista.map((m) => (m.usuario.id === usuarioId ? { ...m, ...mudancas } : m)))
  }

  async function aoDarMatch(match: Match) {
    setEnviando(match.usuario.id)
    try {
      const resposta = await darMatch(match.usuario.id)
      atualizar(match.usuario.id, { voceDeuMatch: true, match: resposta.match })
      if (resposta.match) setNovoMatch(match.usuario.nome.replace(' (teste)', ''))
    } catch {
    } finally {
      setEnviando(null)
    }
  }

  async function aoDesfazer(match: Match) {
    setEnviando(match.usuario.id)
    try {
      await desfazerMatch(match.usuario.id)
      atualizar(match.usuario.id, { voceDeuMatch: false, match: false })
    } catch {
    } finally {
      setEnviando(null)
    }
  }

  const matchesFeitos = matches.filter((m) => m.match)

  useEffect(() => {
    let atual = true
    buscarMatches()
      .then((lista) => {
        if (!atual) return
        setMatches(lista)
        setCarga({ chave: chaveDaBusca, status: 'pronto' })
      })
      .catch(() => {
        if (atual) setCarga({ chave: chaveDaBusca, status: 'erro' })
      })
    return () => {
      atual = false
    }
  }, [chaveDaBusca])

  return (
    <section className="matches">
      <header className="matches-header">
        <h1 className="matches-title">
          Sua <span className="main-title-red">contracena</span>
        </h1>
        <p className="matches-subtitle">
          Pessoas com o gosto parecido com o seu, a partir dos filmes e séries que vocês favoritaram.
        </p>
      </header>

      {novoMatch && (
        <div className="match-aviso" role="status">
          <p>
            <strong>É match!</strong> Você e {novoMatch} deram match. Agora vocês aparecem um para o outro em
            "Seus matches".
          </p>
          <button onClick={() => setNovoMatch(null)} aria-label="Fechar aviso">
            ×
          </button>
        </div>
      )}

      {matchesFeitos.length > 0 && (
        <div className="matches-feitos">
          <h2 className="category-title">Seus matches</h2>
          <ul>
            {matchesFeitos.map((m) => (
              <li key={m.usuario.id}>
                <button className="matches-feitos-pessoa" onClick={() => onVerPerfil(m.usuario.id)}>
                  <Avatar nome={m.usuario.nome} fotoUrl={m.usuario.fotoUrl} tamanho={36} />
                  <span className="matches-feitos-nome">{m.usuario.nome.replace(' (teste)', '')}</span>
                </button>
                <span className="matches-feitos-sintonia">{m.sintonia}%</span>
                <button className="matches-feitos-conversar" onClick={() => onConversar(m.usuario.id)}>
                  Conversar
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {totalFavoritos < 3 && (
        <div className="matches-dica">
          <p>
            Você tem {totalFavoritos} {totalFavoritos === 1 ? 'favorito' : 'favoritos'}. Favorite pelo menos 3
            filmes ou séries para o match ficar mais certeiro.
          </p>
          <button onClick={onIrParaCatalogo}>Ir para o catálogo</button>
        </div>
      )}

      {status === 'carregando' && <p className="empty-message">Procurando sua contracena...</p>}
      {status === 'erro' && (
        <p className="empty-message">Não consegui buscar os matches. Confira se o servidor está ligado.</p>
      )}
      {status === 'pronto' && matches.length === 0 && (
        <p className="empty-message">Ainda não encontramos ninguém com o seu gosto. Favorite mais títulos!</p>
      )}

      <ol className="matches-list">
        {matches.map((match) => {
          const destaque = match.emComum[0]
          return (
            <li key={match.usuario.id} className="match">
              <p className="match-sintonia">
                {match.sintonia}
                <span>%</span>
              </p>

              <div className="match-info">
                <p className="match-label">
                  sintonia
                  {match.usuario.teste && <span className="match-teste">perfil de teste</span>}
                </p>
                <button className="match-pessoa" onClick={() => onVerPerfil(match.usuario.id)}>
                  <Avatar nome={match.usuario.nome} fotoUrl={match.usuario.fotoUrl} tamanho={56} />
                  <span className="match-nome">{match.usuario.nome.replace(' (teste)', '')}</span>
                  <span className="match-ver-perfil">Ver perfil</span>
                </button>

                {match.usuario.generos.length > 0 && (
                  <p className="match-generos">curte {match.usuario.generos.join(' · ')}</p>
                )}

                {destaque ? (
                  <>
                    <p className="match-em-comum">
                      Vocês dois amam <strong>{destaque.title}</strong>
                      {match.totalEmComum > 1 &&
                        ` e mais ${match.totalEmComum - 1} ${match.totalEmComum - 1 === 1 ? 'título' : 'títulos'}`}
                    </p>
                    <div className="match-posters">
                      {match.emComum.map((filme) => (
                        <button
                          key={filme.id}
                          className="match-poster"
                          onClick={() => onOpen(filme)}
                          aria-label={`Ver detalhes de ${filme.title}`}
                        >
                          <img src={filme.posterUrl} alt={filme.title} loading="lazy" />
                        </button>
                      ))}
                    </div>
                  </>
                ) : (
                  <p className="match-em-comum">Nenhum favorito em comum ainda, mas vocês curtem os mesmos gêneros.</p>
                )}

                <div className="match-acoes">
                  {match.match ? (
                    <>
                      <span className="match-botao feito">É match!</span>
                      <button className="match-conversar" onClick={() => onConversar(match.usuario.id)}>
                        Conversar
                      </button>
                      <button
                        className="match-desfazer"
                        onClick={() => aoDesfazer(match)}
                        disabled={enviando === match.usuario.id}
                      >
                        Desfazer
                      </button>
                    </>
                  ) : match.voceDeuMatch ? (
                    <>
                      <span className="match-botao enviado">Match enviado</span>
                      <button
                        className="match-desfazer"
                        onClick={() => aoDesfazer(match)}
                        disabled={enviando === match.usuario.id}
                      >
                        Desfazer
                      </button>
                    </>
                  ) : (
                    <button
                      className="match-botao"
                      onClick={() => aoDarMatch(match)}
                      disabled={enviando === match.usuario.id}
                    >
                      {enviando === match.usuario.id ? 'Enviando...' : 'Dar match'}
                    </button>
                  )}
                </div>
              </div>
            </li>
          )
        })}
      </ol>
    </section>
  )
}

export default MatchesPage
