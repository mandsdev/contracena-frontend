import { useEffect, useState } from 'react'
import { buscarMatches, darMatch, desfazerMatch } from '../api.ts'
import type { Match, Usuario } from '../api.ts'
import type { Movie } from '../components/MovieCard.tsx'
import Avatar from '../components/Avatar.tsx'
import BuscaDePessoas from '../components/BuscaDePessoas.tsx'
import { nomeDoGenero } from '../i18n/generos.ts'
import { useIdioma } from '../i18n/useIdioma.ts'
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
  const { t, idioma } = useIdioma()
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
          {t('Sua')} <span className="main-title-red">contracena</span>
        </h1>
        <p className="matches-subtitle">
          {t('Pessoas com o gosto parecido com o seu, a partir dos filmes e séries que vocês favoritaram.')}
        </p>
      </header>

      <BuscaDePessoas onVerPerfil={onVerPerfil} />

      {novoMatch && (
        <div className="match-aviso" role="status">
          <p>
            <strong>{t('{nome} deu match com você!', { nome: novoMatch })}</strong>{' '}
            {t('Agora vocês podem conversar e aparecem um para o outro em "Seus matches".')}
          </p>
          <button onClick={() => setNovoMatch(null)} aria-label={t('Fechar aviso')}>
            ×
          </button>
        </div>
      )}

      {matchesFeitos.length > 0 && (
        <div className="matches-feitos">
          <h2 className="category-title">{t('Seus matches')}</h2>
          <ul>
            {matchesFeitos.map((m) => (
              <li key={m.usuario.id}>
                <button className="matches-feitos-pessoa" onClick={() => onVerPerfil(m.usuario.id)}>
                  <Avatar nome={m.usuario.nome} fotoUrl={m.usuario.fotoUrl} tamanho={36} />
                  <span className="matches-feitos-nome">
                    {m.usuario.nome.replace(' (teste)', '')}
                    {m.usuario.usuario && <small className="nome-de-usuario">@{m.usuario.usuario}</small>}
                  </span>
                </button>
                <span className="matches-feitos-sintonia">{m.sintonia}%</span>
                <button className="matches-feitos-conversar" onClick={() => onConversar(m.usuario.id)}>
                  {t('Conversar')}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {totalFavoritos < 3 && (
        <div className="matches-dica">
          <p>
            {t(
              totalFavoritos === 1
                ? 'Você tem {n} favorito. Favorite pelo menos 3 filmes ou séries para o match ficar mais certeiro.'
                : 'Você tem {n} favoritos. Favorite pelo menos 3 filmes ou séries para o match ficar mais certeiro.',
              { n: totalFavoritos },
            )}
          </p>
          <button onClick={onIrParaCatalogo}>{t('Ir para o catálogo')}</button>
        </div>
      )}

      {status === 'carregando' && <p className="empty-message">{t('Procurando sua contracena...')}</p>}
      {status === 'erro' && (
        <p className="empty-message">{t('Não consegui buscar os matches. Tenta de novo daqui a pouco.')}</p>
      )}
      {status === 'pronto' && matches.length === 0 && (
        <p className="empty-message">{t('Ainda não encontramos ninguém com o seu gosto. Favorite mais títulos!')}</p>
      )}

      {matches.length > 0 && <h2 className="category-title matches-secao">{t('Pessoas com o seu gosto')}</h2>}

      <ol className="matches-list">
        {matches.map((match) => {
          const destaque = match.emComum[0]
          const nome = match.usuario.nome.replace(' (teste)', '')
          const ocupado = enviando === match.usuario.id
          return (
            <li key={match.usuario.id} className={match.match ? 'match feito' : 'match'}>
              <div className="match-topo">
                <button className="match-pessoa" onClick={() => onVerPerfil(match.usuario.id)}>
                  <Avatar nome={match.usuario.nome} fotoUrl={match.usuario.fotoUrl} tamanho={56} />
                  <span className="match-pessoa-texto">
                    <span className="match-nome">{nome}</span>
                    {match.usuario.usuario && <span className="nome-de-usuario">@{match.usuario.usuario}</span>}
                    {match.usuario.generos.length > 0 && (
                      <span className="match-generos">
                        {t('Curte {generos}', {
                          generos: match.usuario.generos
                            .slice(0, 3)
                            .map((genero) => nomeDoGenero(genero, idioma))
                            .join(', '),
                        })}
                      </span>
                    )}
                  </span>
                </button>
                <p className="match-sintonia" aria-label={t('{n}% de sintonia', { n: match.sintonia })}>
                  {match.sintonia}
                  <span>%</span>
                  <small>{t('sintonia')}</small>
                </p>
              </div>

              {((match.voceDeuMatch && !match.match) || match.usuario.teste) && (
                <div className="match-selos">
                  {!match.match && match.voceDeuMatch && (
                    <span className="match-selo espera">
                      {t('Match enviado, esperando {nome}', { nome: nome.split(' ')[0] })}
                    </span>
                  )}
                  {match.usuario.teste && <span className="match-selo">{t('Perfil de teste')}</span>}
                </div>
              )}

              {destaque ? (
                <>
                  <p className="match-em-comum">
                    {t('Vocês dois amam')} <strong>{destaque.title}</strong>
                    {match.totalEmComum > 1 &&
                      t(match.totalEmComum - 1 === 1 ? ' e mais {n} título' : ' e mais {n} títulos', {
                        n: match.totalEmComum - 1,
                      })}
                  </p>
                  <div className="match-posters">
                    {match.emComum.map((filme) => (
                      <button
                        key={filme.id}
                        className="match-poster"
                        onClick={() => onOpen(filme)}
                        aria-label={t('Ver detalhes de {titulo}', { titulo: filme.title })}
                      >
                        <img src={filme.posterUrl} alt={filme.title} loading="lazy" />
                      </button>
                    ))}
                  </div>
                </>
              ) : (
                <p className="match-em-comum">{t('Nenhum favorito em comum ainda, mas vocês curtem os mesmos gêneros.')}</p>
              )}

              <div className="match-acoes">
                {match.match ? (
                  <button className="match-botao" onClick={() => onConversar(match.usuario.id)}>
                    {t('Conversar')}
                  </button>
                ) : match.voceDeuMatch ? (
                  <button className="match-botao secundario" onClick={() => onVerPerfil(match.usuario.id)}>
                    {t('Ver perfil')}
                  </button>
                ) : (
                  <>
                    <button className="match-botao" onClick={() => aoDarMatch(match)} disabled={ocupado}>
                      {ocupado ? t('Enviando...') : t('Dar match')}
                    </button>
                    <button className="match-botao secundario" onClick={() => onVerPerfil(match.usuario.id)}>
                      {t('Ver perfil')}
                    </button>
                  </>
                )}
                {(match.match || match.voceDeuMatch) && (
                  <button className="match-desfazer" onClick={() => aoDesfazer(match)} disabled={ocupado}>
                    {t('Desfazer match')}
                  </button>
                )}
              </div>
            </li>
          )
        })}
      </ol>
    </section>
  )
}

export default MatchesPage
