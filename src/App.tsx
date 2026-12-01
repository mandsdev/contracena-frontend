import { Fragment, useCallback, useEffect, useState } from 'react'
import MovieRow from './components/MovieRow.tsx'
import TopFive from './components/TopFive.tsx'
import GenreFilter from './components/GenreFilter.tsx'
import MovieModal from './components/MovieModal.tsx'
import Navbar from './components/Navbar.tsx'
import type { Page } from './components/Navbar.tsx'
import SignupPage from './pages/SignupPage.tsx'
import LoginPage from './pages/LoginPage.tsx'
import EsqueciSenhaPage from './pages/EsqueciSenhaPage.tsx'
import RedefinirSenhaPage from './pages/RedefinirSenhaPage.tsx'
import MatchesPage from './pages/MatchesPage.tsx'
import ChatPage from './pages/ChatPage.tsx'
import PerfilPage from './pages/PerfilPage.tsx'
import ProfileModal from './components/ProfileModal.tsx'
import SessoesPage from './pages/SessoesPage.tsx'
import SalaPage from './pages/SalaPage.tsx'
import AvisoDeSessao from './components/AvisoDeSessao.tsx'
import Notificacoes from './components/Notificacoes.tsx'
import Rodape from './components/Rodape.tsx'
import LegalPage from './pages/LegalPage.tsx'
import ModeracaoPage from './pages/ModeracaoPage.tsx'
import ConfirmarEmail from './components/ConfirmarEmail.tsx'
import { ehDocumento } from './legal/config.ts'
import type { Documento } from './legal/config.ts'
import type { Movie } from './components/MovieCard.tsx'
import {
  adicionarFavorito,
  buscarFavoritos,
  buscarEmAltaNoContracena,
  buscarFilmes,
  buscarGeneros,
  buscarRecomendacoes,
  buscarTop5,
  buscarUsuarioLogado,
  criarSalaDoTrailer,
  removerFavorito,
  sair,
} from './api.ts'
import type { Usuario } from './api.ts'
import { nomeCategoria } from './categorias.ts'
import { nomeDoGenero } from './i18n/generos.ts'
import { useIdioma } from './i18n/useIdioma.ts'
import './App.css'

type Fileira = {
  title: string
  genero?: string
  busca?: string
  movies: Movie[]
}

type FileiraParaBuscar = {
  title: string
  genero?: string
  busca?: string
  parametros?: string
  buscar?: () => Promise<Movie[]>
}

const EM_ALTA = { title: 'Em alta agora', parametros: 'limite=40' }
const EM_ALTA_NO_CONTRACENA: FileiraParaBuscar = {
  title: 'Em alta no Contracena',
  buscar: buscarEmAltaNoContracena,
}
const LANCAMENTOS = { title: 'Lançamentos', parametros: 'ordem=recentes&limite=40' }
const ACLAMADOS = { title: 'Aclamados pelo público', parametros: 'ordem=nota&limite=40' }
const SERIES_DO_MOMENTO = { title: 'Séries do momento', parametros: 'tipo=serie&limite=40' }
const SERIES_ACLAMADAS = { title: 'Séries aclamadas', parametros: 'tipo=serie&ordem=nota&limite=40' }

const ORDEM_DOS_GENEROS = [
  'Ação',
  'Comédia',
  'Animação',
  'Terror',
  'Romance',
  'Ficção científica',
  'Drama',
  'Thriller',
  'Família',
  'Crime',
  'Fantasia',
  'Aventura',
  'Mistério',
  'Guerra',
  'História',
  'Música',
  'Faroeste',
]

const IDADE_MAXIMA_DA_FILEIRA: Record<string, number> = {
  Animação: 10,
  Família: 12,
}

function montarPaginaInicial(generos: string[]): FileiraParaBuscar[] {
  const posicao = (g: string) => {
    const i = ORDEM_DOS_GENEROS.indexOf(g)
    return i === -1 ? ORDEM_DOS_GENEROS.length : i
  }

  const fileirasDeGenero = [...generos]
    .sort((a, b) => posicao(a) - posicao(b))
    .map((g) => ({
      title: nomeCategoria(g),
      parametros: `genero=${encodeURIComponent(g)}&limite=50${IDADE_MAXIMA_DA_FILEIRA[g] ? `&idade=${IDADE_MAXIMA_DA_FILEIRA[g]}` : ''}`,
    }))

  const [primeiro, segundo, terceiro, quarto, ...resto] = fileirasDeGenero

  return [
    EM_ALTA,
    EM_ALTA_NO_CONTRACENA,
    primeiro,
    SERIES_DO_MOMENTO,
    LANCAMENTOS,
    segundo,
    terceiro,
    ACLAMADOS,
    quarto,
    SERIES_ACLAMADAS,
    ...resto,
  ].filter((fileira): fileira is FileiraParaBuscar => Boolean(fileira))
}

function App() {
  const { t, idioma } = useIdioma()
  const [page, setPage] = useState<Page>(() => {
    const busca = new URLSearchParams(window.location.search)
    if (busca.get('redefinir')) return 'redefinir'
    const pedida = busca.get('pagina')
    return ehDocumento(pedida) ? pedida : 'catalogo'
  })
  const [tokenDeRedefinicao] = useState(() => new URLSearchParams(window.location.search).get('redefinir') ?? '')

  useEffect(() => {
    if (tokenDeRedefinicao) window.history.replaceState(null, '', window.location.pathname)
  }, [tokenDeRedefinicao])
  const [favorites, setFavorites] = useState<Movie[]>([])
  const [recommendations, setRecommendations] = useState<Movie[]>([])
  const [genre, setGenre] = useState('Todos')
  const [genres, setGenres] = useState<string[]>([])
  const [topFive, setTopFive] = useState<Movie[]>([])
  const [rows, setRows] = useState<Fileira[]>([])
  const [selected, setSelected] = useState<Movie | null>(null)
  const [usuario, setUsuario] = useState<Usuario | null>(null)
  const [avisoLogin, setAvisoLogin] = useState('')
  const [conversaInicial, setConversaInicial] = useState<number | null>(null)
  const [perfilAberto, setPerfilAberto] = useState<number | null>(null)
  const [naoLidas, setNaoLidas] = useState(0)
  const [avisoDeNascimentoFechado, setAvisoDeNascimentoFechado] = useState(false)
  const [salaAberta, setSalaAberta] = useState<string | null>(() =>
    new URLSearchParams(window.location.search).get('sessao'),
  )
  const [erroNosGeneros, setErroNosGeneros] = useState(false)
  const [busca, setBusca] = useState('')
  const [buscaAtiva, setBuscaAtiva] = useState('')

  useEffect(() => {
    const usuarioId = usuario?.id
    if (usuarioId === undefined) {
      setRecommendations([])
      return
    }
    let atual = true
    buscarRecomendacoes()
      .then((lista) => {
        if (atual) setRecommendations(lista)
      })
      .catch(() => {
        if (atual) setRecommendations([])
      })
    return () => {
      atual = false
    }
  }, [usuario?.id])

  useEffect(() => {
    const espera = setTimeout(() => setBuscaAtiva(busca.trim()), 300)
    return () => clearTimeout(espera)
  }, [busca])

  useEffect(() => {
    buscarGeneros()
      .then(setGenres)
      .catch(() => setErroNosGeneros(true))

    buscarUsuarioLogado()
      .then((logado) => {
        setUsuario(logado)
        if (new URLSearchParams(window.location.search).get('sessao')) {
          if (logado) setPage('sala')
          else {
            setAvisoLogin('Entre na sua conta para assistir junto.')
            setPage('login')
          }
        }
      })
      .catch(() => setUsuario(null))
  }, [])

  useEffect(() => {
    let atual = true
    buscarTop5()
      .then((lista) => {
        if (atual) setTopFive(lista)
      })
      .catch(() => {
        if (atual) setTopFive([])
      })
    return () => {
      atual = false
    }
  }, [idioma])

  const usuarioId = usuario?.id
  useEffect(() => {
    if (usuarioId === undefined) return
    let atual = true
    buscarFavoritos()
      .then((lista) => {
        if (atual) setFavorites(lista)
      })
      .catch(() => {})
    return () => {
      atual = false
    }
  }, [usuarioId, idioma])

  const chaveDoCatalogo = `${idioma}|${genre}|${buscaAtiva}|${genres.join(',')}`
  const [cargaDoCatalogo, setCargaDoCatalogo] = useState<{ chave: string; status: 'pronto' | 'erro' } | null>(null)
  const status = erroNosGeneros
    ? 'erro'
    : cargaDoCatalogo?.chave === chaveDoCatalogo
      ? cargaDoCatalogo.status
      : 'carregando'

  useEffect(() => {
    if (genres.length === 0) return

    const fileiras: FileiraParaBuscar[] = buscaAtiva
      ? [
          {
            title: 'Resultados para "{busca}"',
            busca: buscaAtiva,
            parametros: `busca=${encodeURIComponent(buscaAtiva)}&limite=50`,
          },
        ]
      : genre === 'Todos'
        ? montarPaginaInicial(genres)
        : [
            {
              title: '{genero}: os mais populares',
              genero: genre,
              parametros: `genero=${encodeURIComponent(genre)}&limite=30`,
            },
            {
              title: '{genero}: os mais bem avaliados',
              genero: genre,
              parametros: `genero=${encodeURIComponent(genre)}&ordem=nota&limite=30`,
            },
            {
              title: '{genero}: lançamentos',
              genero: genre,
              parametros: `genero=${encodeURIComponent(genre)}&ordem=recentes&limite=30`,
            },
          ]

    let atual = true

    Promise.all(
      fileiras.map((fileira) => {
        const pedido = fileira.buscar ? fileira.buscar() : buscarFilmes(fileira.parametros ?? '')
        const seguro = fileira.buscar ? pedido.catch(() => [] as Movie[]) : pedido
        return seguro.then((movies) => ({ title: fileira.title, genero: fileira.genero, busca: fileira.busca, movies }))
      }),
    )
      .then((resultado) => {
        if (!atual) return
        const jaApareceu = new Set<number | string>()

        const semRepetidos = resultado.map((fileira) => ({
          ...fileira,
          movies: fileira.movies
            .filter((filme) => {
              const chave = filme.id ?? filme.title
              if (jaApareceu.has(chave)) return false
              jaApareceu.add(chave)
              return true
            })
            .slice(0, buscaAtiva ? 50 : 20),
        }))

        const minimo = buscaAtiva ? 1 : 5
        setRows(semRepetidos.filter((fileira) => fileira.movies.length >= minimo))
        setCargaDoCatalogo({ chave: chaveDoCatalogo, status: 'pronto' })
      })
      .catch(() => {
        if (atual) setCargaDoCatalogo({ chave: chaveDoCatalogo, status: 'erro' })
      })

    return () => {
      atual = false
    }
  }, [genre, genres, buscaAtiva, chaveDoCatalogo])

  function abrirSessao(salaId: string) {
    setSelected(null)
    setPerfilAberto(null)
    setSalaAberta(salaId)
    setPage('sala')
    window.history.replaceState(null, '', `?sessao=${salaId}`)
    window.scrollTo({ top: 0 })
  }

  async function assistirTrailerJunto(movie: Movie) {
    if (movie.id === undefined) return
    const sala = await criarSalaDoTrailer(movie.id)
    abrirSessao(sala.id)
  }

  useEffect(() => {
    document.title = naoLidas > 0 ? `(${naoLidas}) Contracena` : 'Contracena'
  }, [naoLidas])

  function conversarCom(usuarioId: number) {
    setPerfilAberto(null)
    setConversaInicial(usuarioId)
    setNaoLidas(0)
    setPage('chat')
    window.scrollTo({ top: 0 })
  }

  function abrirDocumento(documento: Documento) {
    irPara(documento)
    window.history.replaceState(null, '', `?pagina=${documento}`)
  }

  function irPara(destino: Page) {
    if (destino !== 'login') setAvisoLogin('')
    if (destino !== 'sala' && window.location.search) window.history.replaceState(null, '', window.location.pathname)
    if (destino !== 'chat') setConversaInicial(null)
    if (destino === 'chat') setNaoLidas(0)
    setPage(destino)
    window.scrollTo({ top: 0 })
  }

  function aoEntrar(logado: Usuario) {
    setUsuario(logado)
    buscarFavoritos()
      .then(setFavorites)
      .catch(() => setFavorites([]))
    if (salaAberta && new URLSearchParams(window.location.search).get('sessao')) {
      setPage('sala')
      return
    }
    irPara('catalogo')
  }

  async function aoSair() {
    await sair().catch(() => {})
    setUsuario(null)
    setFavorites([])
    setNaoLidas(0)
    irPara('catalogo')
  }

  function aoExcluirConta() {
    setUsuario(null)
    setFavorites([])
    setAvisoLogin('Sua conta foi excluída. Se quiser voltar, é só criar uma nova.')
    setPage('login')
    window.scrollTo({ top: 0 })
  }

  async function toggleFavorite(movie: Movie) {
    if (!usuario) {
      setSelected(null)
      setAvisoLogin('Entre na sua conta para salvar seus favoritos e encontrar sua contracena.')
      setPage('login')
      window.scrollTo({ top: 0 })
      return
    }
    if (movie.id === undefined) return

    const jaEra = favorites.some((f) => f.id === movie.id)
    const antes = favorites
    setFavorites(jaEra ? favorites.filter((f) => f.id !== movie.id) : [movie, ...favorites])

    try {
      if (jaEra) await removerFavorito(movie.id)
      else await adicionarFavorito(movie.id)
      const recomendacoes = await buscarRecomendacoes().catch(() => null)
      if (recomendacoes) setRecommendations(recomendacoes)
    } catch {
      setFavorites(antes)
    }
  }

  const favoriteTitles = favorites.map((f) => f.title)

  const fecharModal = useCallback(() => setSelected(null), [])
  const fecharPerfil = useCallback(() => setPerfilAberto(null), [])

  return (
    <>
      <Navbar page={page} onNavigate={irPara} usuario={usuario} onSair={aoSair} naoLidas={naoLidas} />
      {usuario && !usuario.emailConfirmado && <ConfirmarEmail usuario={usuario} onConfirmado={setUsuario} />}
      {usuario && usuario.emailConfirmado && !usuario.nascimento && !avisoDeNascimentoFechado && page !== 'perfil' && (
        <div className="match-aviso aviso-completar-perfil" role="status">
          <p>
            <strong>{t('Complete seu perfil:')}</strong>
            {t('adicione sua data de nascimento para a sua idade aparecer.')}{' '}
            <button className="aviso-completar-perfil-link" onClick={() => irPara('perfil')}>
              {t('Ir para o perfil')}
            </button>
          </p>
          <button onClick={() => setAvisoDeNascimentoFechado(true)} aria-label={t('Fechar aviso')}>
            ×
          </button>
        </div>
      )}
      <Fragment key={idioma}>

        {page === 'catalogo' && (
          <>
            <section className="hero">
              <h1 className="main-title">
                Contra<span className="main-title-red">cena</span>
              </h1>
              <p className="subtitle">{t('Descubra seu próximo filme favorito.')}</p>
              {usuario && (
                <p className="subtitle">
                  {t('Favorite filmes e séries para encontrar quem tem o seu gosto em')}{' '}
                  <button className="link-inline" onClick={() => irPara('contracena')}>
                    {t('Sua contracena')}
                  </button>
                  .
                </p>
              )}
            </section>

            {topFive.length > 0 && <TopFive movies={topFive} onOpen={setSelected} />}

            {usuario && recommendations.length > 0 && (
              <MovieRow
                title="Recomendados para você"
                movies={recommendations}
                favorites={favoriteTitles}
                onToggleFavorite={toggleFavorite}
                onOpen={setSelected}
              />
            )}

            {favorites.length > 0 && (
              <MovieRow
                title={t('Sua lista')}
                movies={favorites}
                tag={t('Favorito')}
                favorites={favoriteTitles}
                onToggleFavorite={toggleFavorite}
                onOpen={setSelected}
              />
            )}

            <GenreFilter
              genres={['Todos', ...genres]}
              selected={genre}
              onSelect={setGenre}
              busca={busca}
              onBuscaChange={setBusca}
            />

            {status === 'carregando' && <p className="empty-message">{t('Carregando filmes...')}</p>}

            {status === 'erro' && (
              <p className="empty-message">
                {t('Não consegui buscar os filmes. Tenta de novo daqui a pouco.')}
              </p>
            )}

            {status === 'pronto' &&
              rows.map((row) => (
                <MovieRow
                  key={row.title + genre}
                  title={t(row.title, {
                    genero: row.genero ? nomeDoGenero(row.genero, idioma) : '',
                    busca: row.busca ?? '',
                  })}
                  movies={row.movies}
                  favorites={favoriteTitles}
                  onToggleFavorite={toggleFavorite}
                  onOpen={setSelected}
                />
              ))}

            {status === 'pronto' && rows.length === 0 && (
              <p className="empty-message">
                {buscaAtiva
                  ? t('Nenhum filme encontrado para "{busca}".', { busca: buscaAtiva })
                  : t('Nenhum filme de {genero} por aqui ainda.', { genero: nomeDoGenero(genre, idioma) })}
              </p>
            )}
          </>
        )}

        {page === 'cadastro' && (
          <SignupPage genres={genres} onCadastro={aoEntrar} onIrParaLogin={() => irPara('login')} />
        )}

        {page === 'login' && (
          <LoginPage
            aviso={avisoLogin && t(avisoLogin)}
            onLogin={aoEntrar}
            onIrParaCadastro={() => irPara('cadastro')}
            onEsqueciSenha={() => irPara('esqueci')}
          />
        )}

        {page === 'esqueci' && <EsqueciSenhaPage onVoltarParaLogin={() => irPara('login')} />}

        {page === 'redefinir' && (
          <RedefinirSenhaPage
            token={tokenDeRedefinicao}
            onPronto={aoEntrar}
            onPedirOutroLink={() => irPara('esqueci')}
          />
        )}

        {page === 'contracena' && usuario && (
          <MatchesPage
            usuario={usuario}
            totalFavoritos={favorites.length}
            onOpen={setSelected}
            onIrParaCatalogo={() => irPara('catalogo')}
            onConversar={conversarCom}
            onVerPerfil={setPerfilAberto}
          />
        )}

        {page === 'chat' && usuario && (
          <ChatPage
            key={conversaInicial ?? 'lista'}
            usuario={usuario}
            conversaInicial={conversaInicial}
            onIrParaContracena={() => irPara('contracena')}
            onVerPerfil={setPerfilAberto}
          />
        )}

        {page === 'sessoes' && usuario && (
          <SessoesPage usuario={usuario} onAbrirSala={abrirSessao} onIrParaCatalogo={() => irPara('catalogo')} />
        )}

        {page === 'sala' && usuario && salaAberta && (
          <SalaPage salaId={salaAberta} usuario={usuario} onVoltar={() => irPara('sessoes')} />
        )}

        {usuario && <AvisoDeSessao usuario={usuario} salaAtual={page === 'sala' ? salaAberta : null} onAbrir={abrirSessao} />}

        {usuario && (
          <Notificacoes
            usuario={usuario}
            naTelaDeConversas={page === 'chat'}
            onAbrirConversa={conversarCom}
            onMensagemNova={() => {
              if (page !== 'chat') setNaoLidas((total) => total + 1)
            }}
          />
        )}

        {page === 'perfil' && usuario && (
          <PerfilPage
            usuario={usuario}
            favoritos={favorites}
            onAtualizar={setUsuario}
            onOpen={setSelected}
            onContaExcluida={aoExcluirConta}
          />
        )}

        {perfilAberto !== null && usuario && (
          <ProfileModal
            usuarioId={perfilAberto}
            pausado={selected !== null}
            onClose={fecharPerfil}
            onOpen={setSelected}
            onConversar={conversarCom}
          />
        )}

        {ehDocumento(page) && <LegalPage documento={page} onTrocar={abrirDocumento} />}

        {page === 'moderacao' && usuario?.admin && <ModeracaoPage />}

        {page !== 'chat' && page !== 'sala' && <Rodape onAbrirDocumento={abrirDocumento} />}

        {selected && (
          <MovieModal
            movie={selected}
            isFavorite={favoriteTitles.includes(selected.title)}
            onToggleFavorite={toggleFavorite}
            onClose={fecharModal}
            onAssistirJunto={usuario ? assistirTrailerJunto : undefined}
          />
        )}
      </Fragment>
    </>
  )
}

export default App
