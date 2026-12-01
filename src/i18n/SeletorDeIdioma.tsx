import { IDIOMAS } from './idioma.ts'
import { useIdioma } from './useIdioma.ts'

function SeletorDeIdioma() {
  const { idioma, mudarIdioma, t } = useIdioma()

  return (
    <div className="seletor-idioma" role="group" aria-label={t('Idioma')}>
      {IDIOMAS.map((opcao) => (
        <button
          key={opcao.codigo}
          type="button"
          className={opcao.codigo === idioma ? 'seletor-idioma-opcao ativa' : 'seletor-idioma-opcao'}
          onClick={() => mudarIdioma(opcao.codigo)}
          aria-pressed={opcao.codigo === idioma}
          lang={opcao.codigo}
          title={opcao.nome}
        >
          {opcao.sigla}
        </button>
      ))}
    </div>
  )
}

export default SeletorDeIdioma
