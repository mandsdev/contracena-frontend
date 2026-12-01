import { useIdioma } from '../i18n/useIdioma.ts'

export type NivelDaSenha = 'vazia' | 'fraca' | 'media' | 'forte'

const SEQUENCIAS = ['0123456789', 'abcdefghijklmnopqrstuvwxyz', 'qwertyuiop', 'asdfghjkl', 'zxcvbnm']

function temSequencia(senha: string) {
  const texto = senha.toLowerCase()
  return SEQUENCIAS.some((sequencia) => {
    for (let i = 0; i + 4 <= sequencia.length; i++) {
      const trecho = sequencia.slice(i, i + 4)
      if (texto.includes(trecho) || texto.includes([...trecho].reverse().join(''))) return true
    }
    return false
  })
}

export function avaliarSenha(senha: string) {
  const dicas: string[] = []
  if (senha === '') return { nivel: 'vazia' as NivelDaSenha, dicas }

  const tiposDeCaractere = [/[a-z]/, /[A-Z]/, /\d/, /[^A-Za-z0-9]/].filter((regra) => regra.test(senha)).length
  const repetida = /(.)\1{3,}/.test(senha) || new Set(senha.toLowerCase()).size <= 3
  const previsivel = repetida || temSequencia(senha)

  if (senha.length < 8) dicas.push('Use pelo menos 8 caracteres.')
  else if (senha.length < 12) dicas.push('Com 12 caracteres ou mais ela fica bem mais segura.')
  if (!/[a-z]/.test(senha) || !/[A-Z]/.test(senha)) dicas.push('Misture letras maiúsculas e minúsculas.')
  if (!/\d/.test(senha)) dicas.push('Coloque pelo menos um número.')
  if (!/[^A-Za-z0-9]/.test(senha)) dicas.push('Coloque um símbolo, como ! @ # ou ?.')
  if (previsivel) dicas.push('Evite sequências e repetições, como 1234, abcd ou aaaa.')

  let nivel: NivelDaSenha = 'media'
  if (senha.length < 8 || tiposDeCaractere <= 1 || previsivel) nivel = 'fraca'
  else if (senha.length >= 12 && tiposDeCaractere >= 3) nivel = 'forte'
  else if (senha.length >= 10 && tiposDeCaractere === 4) nivel = 'forte'

  return { nivel, dicas }
}

const ROTULOS: Record<Exclude<NivelDaSenha, 'vazia'>, string> = {
  fraca: 'Senha fraca',
  media: 'Senha média',
  forte: 'Senha forte',
}

function ForcaDaSenha({ senha }: { senha: string }) {
  const { t } = useIdioma()
  const { nivel, dicas } = avaliarSenha(senha)

  if (nivel === 'vazia') {
    return (
      <p className="forca-senha-dica">
        {t('Recomendamos uma senha forte: 12 caracteres ou mais, misturando letras, números e símbolos.')}
      </p>
    )
  }

  const preenchidos = nivel === 'fraca' ? 1 : nivel === 'media' ? 2 : 3

  return (
    <div className={`forca-senha ${nivel}`} aria-live="polite">
      <div className="forca-senha-barra" aria-hidden="true">
        {[1, 2, 3].map((parte) => (
          <span key={parte} className={parte <= preenchidos ? 'cheia' : ''} />
        ))}
      </div>
      <p className="forca-senha-rotulo">{t(ROTULOS[nivel])}</p>
      {nivel !== 'forte' && dicas.length > 0 && (
        <ul className="forca-senha-dicas">
          {dicas.map((dica) => (
            <li key={dica}>{t(dica)}</li>
          ))}
        </ul>
      )}
    </div>
  )
}

export function AvisoDeConfirmacao({ senha, confirmacao }: { senha: string; confirmacao: string }) {
  const { t } = useIdioma()
  if (confirmacao === '') return null
  const iguais = senha === confirmacao
  return (
    <p className={iguais ? 'senhas-aviso iguais' : 'senhas-aviso diferentes'} aria-live="polite">
      {iguais ? t('As senhas coincidem.') : t('As senhas não coincidem.')}
    </p>
  )
}

export default ForcaDaSenha
