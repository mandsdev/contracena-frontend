import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import { atualizarPerfil, enviarImagem, removerImagem, urlDaImagem, dataMaximaPara18Anos } from '../api.ts'
import CampoDeUsuario from './CampoDeUsuario.tsx'
import type { TipoDeImagem, Usuario } from '../api.ts'
import { prepararImagem } from '../utils/imagem.ts'
import type { Movie } from './MovieCard.tsx'
import Avatar from './Avatar.tsx'
import { useIdioma } from '../i18n/useIdioma.ts'
import './ProfileEditor.css'

type ProfileEditorProps = {
  usuario: Usuario
  favoritos: Movie[]
  onAtualizar: (usuario: Usuario) => void
  onFechar: () => void
}

const MAXIMO_DE_DESTAQUES = 4
const LIMITE_DA_BIO = 300

const MEDIDAS: Record<TipoDeImagem, [number, number]> = {
  foto: [400, 400],
  banner: [1500, 500],
}

function ProfileEditor({ usuario, favoritos, onAtualizar, onFechar }: ProfileEditorProps) {
  const { t } = useIdioma()
  const [nome, setNome] = useState(usuario.nome)
  const [nomeDeUsuario, setNomeDeUsuario] = useState(usuario.usuario ?? '')
  const [nascimento, setNascimento] = useState(usuario.nascimento ?? '')
  const [pronomes, setPronomes] = useState(usuario.pronomes)
  const [cidade, setCidade] = useState(usuario.cidade)
  const [bio, setBio] = useState(usuario.bio)
  const [destaques, setDestaques] = useState<number[]>(usuario.destaques.map((f) => f.id as number))
  const [erro, setErro] = useState('')
  const [salvando, setSalvando] = useState(false)
  const [enviandoImagem, setEnviandoImagem] = useState<TipoDeImagem | null>(null)

  const entradaDaFoto = useRef<HTMLInputElement>(null)
  const entradaDoBanner = useRef<HTMLInputElement>(null)
  const [menuAberto, setMenuAberto] = useState<TipoDeImagem | null>(null)

  useEffect(() => {
    if (!menuAberto) return
    function fechar(evento: MouseEvent) {
      if (!(evento.target as Element).closest('.editor-lapis-area')) setMenuAberto(null)
    }
    document.addEventListener('click', fechar)
    return () => document.removeEventListener('click', fechar)
  }, [menuAberto])

  function escolherArquivo(tipo: TipoDeImagem) {
    setMenuAberto(null)
    ;(tipo === 'foto' ? entradaDaFoto : entradaDoBanner).current?.click()
  }

  function botaoDeEditar(tipo: TipoDeImagem, temImagem: boolean) {
    const rotulo = tipo === 'foto' ? t('Editar foto') : t('Editar banner')
    return (
      <div className={`editor-lapis-area ${tipo}`}>
        <button
          type="button"
          className="editor-lapis"
          aria-label={rotulo}
          title={rotulo}
          aria-expanded={menuAberto === tipo}
          disabled={enviandoImagem !== null}
          onClick={() => (temImagem ? setMenuAberto(menuAberto === tipo ? null : tipo) : escolherArquivo(tipo))}
        >
          {enviandoImagem === tipo ? (
            <span className="editor-lapis-carregando" aria-hidden="true" />
          ) : (
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
              <path
                d="M4 20h4L19 9l-4-4L4 16v4zM14 6l4 4"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          )}
        </button>
        {menuAberto === tipo && (
          <div className="editor-lapis-menu" role="menu">
            <button type="button" role="menuitem" onClick={() => escolherArquivo(tipo)}>
              {tipo === 'foto' ? t('Trocar foto') : t('Trocar banner')}
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setMenuAberto(null)
                aoRemoverImagem(tipo)
              }}
            >
              {t('Remover')}
            </button>
          </div>
        )}
      </div>
    )
  }

  const [buscaDosDestaques, setBuscaDosDestaques] = useState('')

  const favoritosComId = favoritos.filter((f): f is Movie & { id: number } => f.id !== undefined)
  const filmesPorId = new Map<number, Movie>()
  for (const filme of usuario.destaques) if (filme.id !== undefined) filmesPorId.set(filme.id, filme)
  for (const filme of favoritosComId) filmesPorId.set(filme.id, filme)
  const termoDaBusca = buscaDosDestaques.trim().toLowerCase()
  const favoritosFiltrados = termoDaBusca
    ? favoritosComId.filter((filme) => filme.title.toLowerCase().includes(termoDaBusca))
    : favoritosComId

  async function aoEscolherImagem(tipo: TipoDeImagem, event: ChangeEvent<HTMLInputElement>) {
    const arquivo = event.target.files?.[0]
    event.target.value = ''
    if (!arquivo) return

    setErro('')
    setEnviandoImagem(tipo)
    try {
      const [largura, altura] = MEDIDAS[tipo]
      const imagem = await prepararImagem(arquivo, largura, altura)
      onAtualizar(await enviarImagem(tipo, imagem))
    } catch (falha) {
      setErro(falha instanceof Error ? falha.message : t('Não consegui enviar a imagem.'))
    } finally {
      setEnviandoImagem(null)
    }
  }

  async function aoRemoverImagem(tipo: TipoDeImagem) {
    setErro('')
    setEnviandoImagem(tipo)
    try {
      onAtualizar(await removerImagem(tipo))
    } catch (falha) {
      setErro(falha instanceof Error ? falha.message : t('Não consegui remover a imagem.'))
    } finally {
      setEnviandoImagem(null)
    }
  }

  function alternarDestaque(id: number) {
    setErro('')
    if (destaques.includes(id)) {
      setDestaques(destaques.filter((d) => d !== id))
    } else if (destaques.length < MAXIMO_DE_DESTAQUES) {
      setDestaques([...destaques, id])
    } else {
      setErro(t('Você pode escolher até {n} destaques. Tire um para colocar outro.', { n: MAXIMO_DE_DESTAQUES }))
    }
  }

  async function salvar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (nome.trim() === '') {
      setErro(t('Seu nome não pode ficar vazio.'))
      return
    }
    if (nomeDeUsuario.length < 3) {
      setErro(t('Escolha um nome de usuário com pelo menos 3 caracteres.'))
      return
    }

    setErro('')
    setSalvando(true)
    try {
      onAtualizar(await atualizarPerfil({ nome, pronomes, cidade, bio, destaques, usuario: nomeDeUsuario, nascimento }))
      onFechar()
    } catch (falha) {
      setErro(falha instanceof Error ? falha.message : t('Não consegui salvar.'))
    } finally {
      setSalvando(false)
    }
  }

  const banner = urlDaImagem(usuario.bannerUrl)

  return (
    <form className="editor" onSubmit={salvar}>
      <div className="editor-imagens">
        <div className={banner ? 'editor-banner' : 'editor-banner vazio'}>
          {banner && <img src={banner} alt={t('Seu banner')} />}
          {botaoDeEditar('banner', Boolean(banner))}
        </div>

        <div className="editor-foto">
          <div className="editor-foto-moldura">
            <Avatar nome={nome || usuario.nome} fotoUrl={usuario.fotoUrl} tamanho={112} />
            {botaoDeEditar('foto', Boolean(usuario.fotoUrl))}
          </div>
        </div>

        <input
          ref={entradaDaFoto}
          type="file"
          accept="image/*"
          hidden
          onChange={(e) => aoEscolherImagem('foto', e)}
        />
        <input
          ref={entradaDoBanner}
          type="file"
          accept="image/*"
          hidden
          onChange={(e) => aoEscolherImagem('banner', e)}
        />
        <p className="editor-dica">{t('A foto é cortada em quadrado e o banner em formato largo (3 por 1), pelo centro.')}</p>
      </div>

      <div className="editor-campos">
        <label className="signup-label">
          {t('Nome')}
          <input className="signup-input" value={nome} onChange={(e) => setNome(e.target.value)} maxLength={40} />
        </label>

        <div className="editor-dupla">
          <CampoDeUsuario valor={nomeDeUsuario} onChange={setNomeDeUsuario} valorOriginal={usuario.usuario} />
          <label className="signup-label">
            {t('Data de nascimento')}
            <input
              className="signup-input"
              type="date"
              value={nascimento}
              onChange={(e) => setNascimento(e.target.value)}
              max={dataMaximaPara18Anos()}
              min="1900-01-01"
            />
            <small className="campo-usuario-aviso">{t('Só a sua idade aparece no perfil, nunca a data.')}</small>
          </label>
        </div>

        <div className="editor-dupla">
          <label className="signup-label">
            {t('Pronomes')}
            <input
              className="signup-input"
              value={pronomes}
              onChange={(e) => setPronomes(e.target.value)}
              placeholder={t('ela/dela')}
              maxLength={20}
            />
          </label>
          <label className="signup-label">
            {t('Cidade')}
            <input
              className="signup-input"
              value={cidade}
              onChange={(e) => setCidade(e.target.value)}
              placeholder="São Paulo"
              maxLength={60}
            />
          </label>
        </div>

        <label className="signup-label">
          <span className="editor-rotulo">
            {t('Descrição')}
            <span className={bio.length > LIMITE_DA_BIO - 20 ? 'editor-contador quase' : 'editor-contador'}>
              {bio.length}/{LIMITE_DA_BIO}
            </span>
          </span>
          <textarea
            className="signup-input editor-bio"
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder={t('Conte um pouco do seu gosto: o filme que te fez chorar, a série que você reassiste todo ano...')}
            maxLength={LIMITE_DA_BIO}
            rows={4}
          />
        </label>
      </div>

      <div className="editor-destaques">
        <p className="signup-label">
          <span className="editor-rotulo">
            {t('Destaques')}
            <span className="editor-contador">
              {destaques.length}/{MAXIMO_DE_DESTAQUES}
            </span>
          </span>
        </p>
        {favoritosComId.length === 0 ? (
          <p className="editor-dica">{t('Favorite filmes e séries no catálogo para escolher seus destaques.')}</p>
        ) : (
          <>
            <p className="editor-dica">
              {t('Toque nos seus favoritos para escolher até 4. Eles aparecem nessa ordem no perfil.')}
            </p>
            <ol className="editor-vagas" aria-label={t('Seus destaques')}>
              {Array.from({ length: MAXIMO_DE_DESTAQUES }, (_, posicao) => {
                const id = destaques[posicao]
                const filme = id === undefined ? undefined : filmesPorId.get(id)
                if (id === undefined) {
                  return (
                    <li key={posicao} className="editor-vaga vazia">
                      <span className="editor-vaga-numero">{posicao + 1}</span>
                    </li>
                  )
                }
                return (
                  <li key={posicao} className="editor-vaga">
                    {filme && <img src={filme.posterUrl} alt={filme.title} />}
                    <span className="editor-vaga-numero">{posicao + 1}</span>
                    <button
                      type="button"
                      className="editor-vaga-tirar"
                      onClick={() => alternarDestaque(id)}
                      aria-label={t('Tirar {titulo} dos destaques', { titulo: filme?.title ?? t('este título') })}
                    >
                      ×
                    </button>
                  </li>
                )
              })}
            </ol>

            {favoritosComId.length > 8 && (
              <input
                className="signup-input editor-busca"
                type="search"
                value={buscaDosDestaques}
                onChange={(e) => setBuscaDosDestaques(e.target.value)}
                placeholder={t('Buscar entre seus {n} favoritos', { n: favoritosComId.length })}
                aria-label={t('Buscar nos seus favoritos')}
              />
            )}

            <div className="editor-destaques-lista">
              {favoritosFiltrados.map((filme) => {
                const posicao = destaques.indexOf(filme.id)
                return (
                  <button
                    key={filme.id}
                    type="button"
                    className={posicao >= 0 ? 'editor-destaque escolhido' : 'editor-destaque'}
                    onClick={() => alternarDestaque(filme.id)}
                    aria-pressed={posicao >= 0}
                  >
                    <span className="editor-destaque-capa">
                      <img src={filme.posterUrl} alt="" loading="lazy" />
                      {posicao >= 0 && <span className="editor-destaque-numero">{posicao + 1}</span>}
                    </span>
                    <span className="editor-destaque-titulo">{filme.title}</span>
                  </button>
                )
              })}
              {favoritosFiltrados.length === 0 && (
                <p className="editor-dica editor-sem-resultado">{t('Nenhum favorito com esse nome.')}</p>
              )}
            </div>
          </>
        )}
      </div>

      {erro && <p className="signup-error">{erro}</p>}

      <div className="editor-botoes">
        <button type="button" className="perfil-botao" onClick={onFechar}>
          {t('Cancelar')}
        </button>
        <button type="submit" className="perfil-botao vermelho" disabled={salvando}>
          {salvando ? t('Salvando...') : t('Salvar perfil')}
        </button>
      </div>
    </form>
  )
}

export default ProfileEditor
