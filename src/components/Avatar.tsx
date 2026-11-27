import { urlDaImagem } from '../api.ts'

type AvatarProps = {
  nome: string
  fotoUrl: string | null | undefined
  tamanho?: number
}

function Avatar({ nome, fotoUrl, tamanho = 48 }: AvatarProps) {
  const url = urlDaImagem(fotoUrl)
  const inicial = nome.replace(' (teste)', '').trim().charAt(0).toUpperCase() || '?'

  return (
    <span
      className="avatar"
      style={{ width: tamanho, height: tamanho, fontSize: tamanho * 0.5 }}
      aria-hidden="true"
    >
      {url ? <img src={url} alt="" loading="lazy" /> : inicial}
    </span>
  )
}

export default Avatar
