import { traduzirTexto } from '../i18n/traduzir.ts'
const TAMANHO_MAXIMO_DO_ARQUIVO = 20 * 1024 * 1024

function carregar(arquivo: File) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const endereco = URL.createObjectURL(arquivo)
    const imagem = new Image()
    imagem.onload = () => {
      URL.revokeObjectURL(endereco)
      resolve(imagem)
    }
    imagem.onerror = () => {
      URL.revokeObjectURL(endereco)
      reject(new Error(traduzirTexto('Não consegui abrir essa imagem. Tente outra (JPG, PNG ou WebP).')))
    }
    imagem.src = endereco
  })
}

export async function prepararImagem(arquivo: File, largura: number, altura: number) {
  if (!arquivo.type.startsWith('image/')) {
    throw new Error(traduzirTexto('Escolha um arquivo de imagem.'))
  }
  if (arquivo.size > TAMANHO_MAXIMO_DO_ARQUIVO) {
    throw new Error(traduzirTexto('Essa imagem é grande demais (máximo 20 MB).'))
  }

  const imagem = await carregar(arquivo)
  const escala = Math.max(largura / imagem.naturalWidth, altura / imagem.naturalHeight)
  const larguraDesenhada = imagem.naturalWidth * escala
  const alturaDesenhada = imagem.naturalHeight * escala

  const tela = document.createElement('canvas')
  tela.width = largura
  tela.height = altura
  const pincel = tela.getContext('2d')
  if (!pincel) throw new Error(traduzirTexto('Seu navegador não conseguiu preparar a imagem.'))

  pincel.fillStyle = '#ffffff'
  pincel.fillRect(0, 0, largura, altura)
  pincel.drawImage(
    imagem,
    (largura - larguraDesenhada) / 2,
    (altura - alturaDesenhada) / 2,
    larguraDesenhada,
    alturaDesenhada,
  )

  return tela.toDataURL('image/jpeg', 0.86)
}
