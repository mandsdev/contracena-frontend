import { useState, type FormEvent } from 'react'
import { confirmarEmail, reenviarCodigoDeConfirmacao } from '../api.ts'
import type { Usuario } from '../api.ts'
import { useIdioma } from '../i18n/useIdioma.ts'

type ConfirmarEmailProps = {
  usuario: Usuario
  onConfirmado: (usuario: Usuario) => void
}

function ConfirmarEmail({ usuario, onConfirmado }: ConfirmarEmailProps) {
  const { t } = useIdioma()
  const [codigo, setCodigo] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [mensagem, setMensagem] = useState<{ tipo: 'erro' | 'ok'; texto: string } | null>(null)

  async function confirmar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (codigo.length !== 6) {
      setMensagem({ tipo: 'erro', texto: t('O código tem 6 números.') })
      return
    }
    setEnviando(true)
    setMensagem(null)
    try {
      onConfirmado(await confirmarEmail(codigo))
    } catch (falha) {
      setMensagem({ tipo: 'erro', texto: falha instanceof Error ? falha.message : t('Não consegui confirmar.') })
    } finally {
      setEnviando(false)
    }
  }

  async function reenviar() {
    setMensagem(null)
    try {
      await reenviarCodigoDeConfirmacao()
      setMensagem({ tipo: 'ok', texto: t('Mandamos um código novo. Confira também o spam.') })
    } catch (falha) {
      setMensagem({ tipo: 'erro', texto: falha instanceof Error ? falha.message : t('Não consegui reenviar.') })
    }
  }

  return (
    <form className="confirmar-email" onSubmit={confirmar}>
      <div className="confirmar-email-texto">
        <strong>{t('Confirme seu e-mail')}</strong>
        <span>
          {t('Mandamos um código de 6 números para {email}. Ele libera o match, as conversas e as sessões.', {
            email: usuario.email,
          })}
        </span>
      </div>
      <div className="confirmar-email-acoes">
        <input
          className="signup-input confirmar-email-campo"
          value={codigo}
          onChange={(e) => setCodigo(e.target.value.replace(/\D/g, '').slice(0, 6))}
          inputMode="numeric"
          autoComplete="one-time-code"
          placeholder="000000"
          aria-label={t('Código de confirmação')}
        />
        <button className="perfil-botao vermelho" type="submit" disabled={enviando}>
          {enviando ? t('Confirmando...') : t('Confirmar')}
        </button>
        <button className="confirmar-email-reenviar" type="button" onClick={reenviar}>
          {t('Reenviar código')}
        </button>
      </div>
      {mensagem && (
        <p className={mensagem.tipo === 'erro' ? 'signup-error' : 'confirmar-email-ok'}>{mensagem.texto}</p>
      )}
    </form>
  )
}

export default ConfirmarEmail
