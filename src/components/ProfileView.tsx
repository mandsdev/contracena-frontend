import type { ReactNode } from 'react'
import { urlDaImagem } from '../api.ts'
import type { PerfilPublico } from '../api.ts'
import type { Movie } from './MovieCard.tsx'
import Avatar from './Avatar.tsx'
import { nomeDoGenero } from '../i18n/generos.ts'
import { useIdioma } from '../i18n/useIdioma.ts'
import './ProfileView.css'

type ProfileViewProps = {
  perfil: PerfilPublico
  onOpen?: (movie: Movie) => void
  children?: ReactNode
}

function ProfileView({ perfil, onOpen, children }: ProfileViewProps) {
  const { t, idioma } = useIdioma()
  const banner = urlDaImagem(perfil.bannerUrl)
  const nome = perfil.nome.replace(' (teste)', '')
  const idade = perfil.idade !== null ? t('{idade} anos', { idade: perfil.idade }) : ''
  const detalhes = [idade, perfil.pronomes, perfil.cidade].filter(Boolean)

  return (
    <article className="perfil">
      <div className={banner ? 'perfil-banner' : 'perfil-banner vazio'}>
        {banner && <img src={banner} alt="" />}
      </div>

      <div className="perfil-cabecalho">
        <div className="perfil-avatar">
          <Avatar nome={perfil.nome} fotoUrl={perfil.fotoUrl} tamanho={128} />
        </div>
        {children && <div className="perfil-acoes">{children}</div>}
      </div>

      <div className="perfil-corpo">
        <h2 className="perfil-nome">
          {nome}
          {perfil.teste && <span className="match-teste">{t('perfil de teste')}</span>}
        </h2>
        {perfil.usuario && <p className="perfil-usuario">@{perfil.usuario}</p>}
        {detalhes.length > 0 && <p className="perfil-detalhes">{detalhes.join(' · ')}</p>}

        {perfil.bio ? (
          <p className="perfil-bio">{perfil.bio}</p>
        ) : (
          <p className="perfil-bio vazia">{t('Ainda sem descrição.')}</p>
        )}

        <dl className="perfil-numeros">
          <div>
            <dt>{t('Favoritos')}</dt>
            <dd>{perfil.totalFavoritos}</dd>
          </div>
          {perfil.generos.length > 0 && (
            <div>
              <dt>{t('Curte')}</dt>
              <dd>{perfil.generos.map((genero) => nomeDoGenero(genero, idioma)).join(' / ')}</dd>
            </div>
          )}
        </dl>

        {perfil.destaques.length > 0 && (
          <section className="perfil-destaques">
            <h3>{t('Destaques')}</h3>
            <div className="perfil-destaques-lista">
              {perfil.destaques.map((filme) => (
                <button
                  key={filme.id}
                  className="perfil-destaque"
                  onClick={() => onOpen?.(filme)}
                  disabled={!onOpen}
                  aria-label={t('Ver detalhes de {titulo}', { titulo: filme.title })}
                >
                  <img src={filme.posterUrl} alt={filme.title} loading="lazy" />
                  <span>{filme.title}</span>
                </button>
              ))}
            </div>
          </section>
        )}
      </div>
    </article>
  )
}

export default ProfileView
