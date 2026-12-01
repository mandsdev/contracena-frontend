import type { Movie } from './components/MovieCard.tsx'
import { idiomaAtual } from './i18n/idioma.ts'
import { traduzirTexto } from './i18n/traduzir.ts'

const API_URL = '/api'
const WEBSOCKET_URL = `${window.location.protocol === 'https:' ? 'wss' : 'ws'}://${window.location.host}/api/ws`
const CHAVE_DO_TOKEN = 'contracena-token'

export function urlDaImagem(caminho: string | null | undefined) {
  return caminho ? API_URL + caminho : null
}

export class ErroDaApi extends Error {
  status: number

  constructor(mensagem: string, status: number) {
    super(mensagem)
    this.status = status
  }
}

function lerToken() {
  try {
    return localStorage.getItem(CHAVE_DO_TOKEN)
  } catch {
    return null
  }
}

function salvarToken(token: string | null) {
  try {
    if (token) localStorage.setItem(CHAVE_DO_TOKEN, token)
    else localStorage.removeItem(CHAVE_DO_TOKEN)
  } catch {
  }
}

async function pedir<T>(caminho: string, opcoes: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = { 'X-Idioma': idiomaAtual() }
  const token = lerToken()
  if (token) headers.Authorization = `Bearer ${token}`
  if (opcoes.body) headers['Content-Type'] = 'application/json'

  const resposta = await fetch(API_URL + caminho, { ...opcoes, headers })

  if (!resposta.ok) {
    let mensagem = traduzirTexto('O servidor respondeu com erro.')
    try {
      const dados = await resposta.json()
      if (typeof dados.detail === 'string') mensagem = dados.detail
    } catch {
    }
    throw new ErroDaApi(mensagem, resposta.status)
  }

  return resposta.json()
}

export function buscarTop5() {
  return pedir<Movie[]>('/top5')
}

export function buscarGeneros() {
  return pedir<string[]>('/generos')
}

export function buscarFilmes(parametros: string) {
  return pedir<Movie[]>('/filmes?' + parametros)
}

export function buscarEmAltaNoContracena() {
  return pedir<Movie[]>('/em-alta-contracena')
}

export function buscarRecomendacoes() {
  return pedir<Movie[]>('/recomendacoes')
}

export type Ator = {
  name: string
  character: string
  photoUrl: string | null
}

export type Provedor = {
  nome: string
  logoUrl: string | null
}

export type OndeAssistir = {
  link: string | null
  assinatura: Provedor[]
  aluguel: Provedor[]
  compra: Provedor[]
}

export type MovieDetails = Movie & {
  watch?: OndeAssistir | null
  runtime?: number | null
  seasons?: number | null
  cast: Ator[]
  directors: string[]
  directorsLabel: string
}

export function buscarDetalhes(id: number) {
  return pedir<MovieDetails>(`/filmes/${id}`)
}

export type PerfilPublico = {
  id: number
  nome: string
  usuario: string | null
  idade: number | null
  teste: boolean
  generos: string[]
  fotoUrl: string | null
  bannerUrl: string | null
  bio: string
  cidade: string
  pronomes: string
  destaques: Movie[]
  totalFavoritos: number
  match?: boolean
}

export type Usuario = PerfilPublico & {
  email: string
  admin: boolean
  mostrarSessoes: boolean
  nascimento: string | null
  emailConfirmado: boolean
}

type RespostaDeLogin = {
  token: string
  usuario: Usuario
}

export async function cadastrar(dados: {
  nome: string
  email: string
  senha: string
  generos: string[]
  aceitouTermos: boolean
  mostrarSessoes: boolean
  usuario: string
  nascimento: string
}) {
  const resposta = await pedir<RespostaDeLogin>('/cadastro', {
    method: 'POST',
    body: JSON.stringify(dados),
  })
  salvarToken(resposta.token)
  return resposta.usuario
}

export async function entrar(email: string, senha: string) {
  const resposta = await pedir<RespostaDeLogin>('/login', {
    method: 'POST',
    body: JSON.stringify({ email, senha }),
  })
  salvarToken(resposta.token)
  return resposta.usuario
}

export function pedirNovaSenha(email: string) {
  return pedir('/senha/esqueci', { method: 'POST', body: JSON.stringify({ email }) })
}

export async function redefinirSenha(token: string, senha: string) {
  const resposta = await pedir<RespostaDeLogin>('/senha/redefinir', {
    method: 'POST',
    body: JSON.stringify({ token, senha }),
  })
  salvarToken(resposta.token)
  return resposta.usuario
}

export async function buscarUsuarioLogado() {
  if (!lerToken()) return null
  try {
    return await pedir<Usuario>('/eu')
  } catch (erro) {
    if (erro instanceof ErroDaApi && (erro.status === 401 || erro.status === 403)) {
      salvarToken(null)
      return null
    }
    throw erro
  }
}

export async function excluirConta(senha: string) {
  await pedir('/eu', { method: 'DELETE', body: JSON.stringify({ senha }) })
  salvarToken(null)
  fecharTempoReal()
}

export async function baixarMeusDados() {
  const token = lerToken()
  const resposta = await fetch(API_URL + '/eu/dados', {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  })
  if (!resposta.ok) throw new ErroDaApi(traduzirTexto('Não consegui juntar seus dados agora. Tenta de novo?'), resposta.status)
  const arquivo = await resposta.blob()
  const endereco = URL.createObjectURL(arquivo)
  const link = document.createElement('a')
  link.href = endereco
  link.download = 'meus-dados-contracena.json'
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(endereco)
}

export async function baixarBackup() {
  const token = lerToken()
  const resposta = await fetch(API_URL + '/moderacao/backup', {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  })
  if (!resposta.ok) throw new ErroDaApi(traduzirTexto('Não consegui gerar o backup agora. Tenta de novo?'), resposta.status)
  const arquivo = await resposta.blob()
  const nome =
    resposta.headers.get('Content-Disposition')?.match(/filename="?([^"]+)"?/)?.[1] ?? 'backup-contracena.zip'
  const endereco = URL.createObjectURL(arquivo)
  const link = document.createElement('a')
  link.href = endereco
  link.download = nome
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(endereco)
}

export async function sair() {
  try {
    await pedir('/sair', { method: 'POST' })
  } finally {
    salvarToken(null)
    fecharTempoReal()
  }
}

export type DadosDoPerfil = {
  nome: string
  bio: string
  cidade: string
  pronomes: string
  destaques: number[]
  usuario: string
  nascimento: string
}

export function verificarNomeDeUsuario(usuario: string) {
  return pedir<{ disponivel: boolean; motivo: string | null }>(
    '/usuarios/disponivel?usuario=' + encodeURIComponent(usuario),
  )
}

export function limparNomeDeUsuario(texto: string) {
  return texto
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9_.]/g, '')
    .slice(0, 20)
}

export function dataMaximaPara18Anos() {
  const hoje = new Date()
  hoje.setFullYear(hoje.getFullYear() - 18)
  return hoje.toISOString().slice(0, 10)
}

export function atualizarPerfil(dados: DadosDoPerfil) {
  return pedir<Usuario>('/eu/perfil', { method: 'PUT', body: JSON.stringify(dados) })
}

export function confirmarEmail(codigo: string) {
  return pedir<Usuario>('/eu/email/confirmar', { method: 'POST', body: JSON.stringify({ codigo }) })
}

export function reenviarCodigoDeConfirmacao() {
  return pedir<{ ok: boolean }>('/eu/email/reenviar', { method: 'POST' })
}

export function atualizarPrivacidade(mostrarSessoes: boolean) {
  return pedir<Usuario>('/eu/privacidade', { method: 'PUT', body: JSON.stringify({ mostrarSessoes }) })
}

export type TipoDeImagem = 'foto' | 'banner'

export function enviarImagem(tipo: TipoDeImagem, imagem: string) {
  return pedir<Usuario>('/eu/imagem/' + tipo, { method: 'POST', body: JSON.stringify({ imagem }) })
}

export function removerImagem(tipo: TipoDeImagem) {
  return pedir<Usuario>('/eu/imagem/' + tipo, { method: 'DELETE' })
}

export function buscarPerfil(usuarioId: number) {
  return pedir<PerfilPublico>('/perfis/' + usuarioId)
}

export function buscarFavoritos() {
  return pedir<Movie[]>('/favoritos')
}

export function adicionarFavorito(id: number) {
  return pedir('/favoritos/' + id, { method: 'POST' })
}

export function removerFavorito(id: number) {
  return pedir('/favoritos/' + id, { method: 'DELETE' })
}

export type Match = {
  usuario: {
    id: number
    nome: string
    usuario: string | null
    teste: boolean
    generos: string[]
    fotoUrl: string | null
  }
  sintonia: number
  voceDeuMatch: boolean
  match: boolean
  totalEmComum: number
  emComum: Movie[]
}

export function buscarMatches() {
  return pedir<Match[]>('/matches')
}

export function darMatch(usuarioId: number) {
  return pedir<{ match: boolean }>('/matches/' + usuarioId, { method: 'POST' })
}

export function desfazerMatch(usuarioId: number) {
  return pedir('/matches/' + usuarioId, { method: 'DELETE' })
}

export type Mensagem = {
  id: number
  de: number
  para: number
  texto: string
  criadoEm: string
  minha: boolean
}

export type Conversa = {
  usuario: {
    id: number
    nome: string
    usuario: string | null
    teste: boolean
    fotoUrl: string | null
  }
  ultimaMensagem: Mensagem | null
  emComum: Movie | null
}

export function buscarConversas() {
  return pedir<Conversa[]>('/conversas')
}

export function buscarMensagens(usuarioId: number) {
  return pedir<Mensagem[]>('/conversas/' + usuarioId)
}

export function enviarMensagem(usuarioId: number, texto: string) {
  return pedir<Mensagem>('/conversas/' + usuarioId, {
    method: 'POST',
    body: JSON.stringify({ texto }),
  })
}

export type Bloqueado = {
  id: number
  nome: string
  criadoEm: string
}

export const MOTIVOS_DE_DENUNCIA = [
  { valor: 'spam', texto: 'Spam ou propaganda' },
  { valor: 'ofensa', texto: 'Ofensas ou assédio' },
  { valor: 'perfil_falso', texto: 'Perfil falso' },
  { valor: 'conteudo_improprio', texto: 'Conteúdo impróprio' },
  { valor: 'outro', texto: 'Outro motivo' },
] as const

export function buscarBloqueados() {
  return pedir<Bloqueado[]>('/bloqueios')
}

export function bloquear(usuarioId: number) {
  return pedir('/bloqueios/' + usuarioId, { method: 'POST' })
}

export function desbloquear(usuarioId: number) {
  return pedir('/bloqueios/' + usuarioId, { method: 'DELETE' })
}

export function denunciar(usuarioId: number, motivo: string, detalhes: string) {
  return pedir('/denuncias/' + usuarioId, {
    method: 'POST',
    body: JSON.stringify({ motivo, detalhes }),
  })
}

export type Pessoa = {
  id: number
  nome: string
  usuario: string | null
  fotoUrl: string | null
}

export type PessoaEncontrada = Pessoa & { match: boolean }

export function buscarPessoas(busca: string) {
  return pedir<PessoaEncontrada[]>('/pessoas?busca=' + encodeURIComponent(busca))
}

export type Sala = {
  id: string
  fonte: 'youtube' | 'drive'
  videoId: string
  titulo: string
  tituloId: number | null
  dono: Pessoa
  ativa: boolean
  publica: boolean
  criadoEm: string
  presentes: Pessoa[]
}

export type EstadoDaSala = {
  tocando: boolean
  posicao: number
  atualizadoEm: number
}

export type MensagemDaSala = {
  id: number
  de: Pessoa | null
  texto: string
  criadoEm: string
}

export type SalaCompleta = Sala & {
  estado: EstadoDaSala
  agora: number
  mensagens: MensagemDaSala[]
}

export function criarSala(link: string, titulo: string, publica: boolean) {
  return pedir<Sala>('/salas', { method: 'POST', body: JSON.stringify({ link, titulo, publica }) })
}

export function criarSalaDoTrailer(tituloId: number) {
  return pedir<Sala>('/salas/trailer/' + tituloId, { method: 'POST' })
}

export function buscarSalas() {
  return pedir<Sala[]>('/salas')
}

export function abrirSala(salaId: string) {
  return pedir<SalaCompleta>('/salas/' + salaId)
}

export function encerrarSala(salaId: string) {
  return pedir('/salas/' + salaId, { method: 'DELETE' })
}

export function enviarMensagemNaSala(salaId: string, texto: string) {
  return pedir<MensagemDaSala>(`/salas/${salaId}/mensagens`, {
    method: 'POST',
    body: JSON.stringify({ texto }),
  })
}

export type AvisoDoServidor =
  | { tipo: 'mensagem'; conversaCom: number; mensagem: Mensagem; de?: Pessoa }
  | { tipo: 'match'; pessoa: Pessoa }
  | {
      tipo: 'sala:estado'
      sala: string
      estado: EstadoDaSala
      agora: number
      acao?: 'play' | 'pause' | 'seek'
      por?: { id: number; nome: string }
    }
  | { tipo: 'sala:presenca'; sala: string; presentes: Pessoa[] }
  | { tipo: 'sala:mensagem'; sala: string; mensagem: MensagemDaSala }
  | { tipo: 'sala:encerrada'; sala: string }
  | { tipo: 'sala:nova'; sala: Sala }

type Ouvinte = {
  aoReceber: (aviso: AvisoDoServidor) => void
  aoConectar?: () => void
}

const ouvintes = new Set<Ouvinte>()
let socket: WebSocket | null = null
let esperaParaReconectar: ReturnType<typeof setTimeout> | undefined
let esperaParaFechar: ReturnType<typeof setTimeout> | undefined

function conectarTempoReal() {
  if (socket && (socket.readyState === WebSocket.OPEN || socket.readyState === WebSocket.CONNECTING)) return
  const token = lerToken()
  if (!token || ouvintes.size === 0) return

  const novo = new WebSocket(WEBSOCKET_URL)
  socket = novo

  novo.onopen = () => {
    novo.send(JSON.stringify({ tipo: 'entrar', token }))
    ouvintes.forEach((o) => o.aoConectar?.())
  }

  novo.onmessage = (evento) => {
    let aviso: AvisoDoServidor
    try {
      aviso = JSON.parse(evento.data)
    } catch {
      return
    }
    ouvintes.forEach((o) => o.aoReceber(aviso))
  }

  novo.onclose = () => {
    if (socket !== novo) return
    socket = null
    if (ouvintes.size > 0) esperaParaReconectar = setTimeout(conectarTempoReal, 3000)
  }
}

export function ouvirTempoReal(aoReceber: Ouvinte['aoReceber'], aoConectar?: () => void) {
  const ouvinte: Ouvinte = { aoReceber, aoConectar }
  clearTimeout(esperaParaFechar)
  ouvintes.add(ouvinte)
  if (socket?.readyState === WebSocket.OPEN) aoConectar?.()
  else conectarTempoReal()

  return () => {
    ouvintes.delete(ouvinte)
    if (ouvintes.size === 0) esperaParaFechar = setTimeout(fecharTempoReal, 300)
  }
}

export function enviarTempoReal(dados: object) {
  if (socket?.readyState === WebSocket.OPEN) {
    socket.send(JSON.stringify(dados))
    return true
  }
  return false
}

export function fecharTempoReal() {
  clearTimeout(esperaParaReconectar)
  clearTimeout(esperaParaFechar)
  const antigo = socket
  socket = null
  antigo?.close()
}

export function ouvirMensagens(aoReceber: (conversaCom: number, mensagem: Mensagem) => void) {
  return ouvirTempoReal((aviso) => {
    if (aviso.tipo === 'mensagem') aoReceber(aviso.conversaCom, aviso.mensagem)
  })
}

export type PessoaNaModeracao = {
  id: number
  nome: string
  fotoUrl: string | null
  teste: boolean
  suspensoEm: string | null
  denunciasRecebidas: number
  criadaEm: string
}

export type DenunciaNaModeracao = {
  id: number
  motivo: string
  motivoTexto: string
  detalhes: string | null
  criadaEm: string
  status: 'aberta' | 'resolvida'
  decisao: 'arquivada' | 'suspensa' | null
  nota: string | null
  resolvidaEm: string | null
  denunciante: PessoaNaModeracao | null
  denunciado: PessoaNaModeracao | null
  conversa: { id: number; doDenunciado: boolean; texto: string; criadoEm: string }[]
}

export function buscarDenuncias(status: 'aberta' | 'resolvida') {
  return pedir<{ abertas: number; denuncias: DenunciaNaModeracao[] }>('/moderacao/denuncias?status=' + status)
}

export function decidirDenuncia(id: number, acao: 'arquivar' | 'suspender', nota: string) {
  return pedir(`/moderacao/denuncias/${id}`, { method: 'POST', body: JSON.stringify({ acao, nota }) })
}

export function buscarSuspensos() {
  return pedir<PessoaNaModeracao[]>('/moderacao/suspensos')
}

export function reativarConta(usuarioId: number) {
  return pedir(`/moderacao/usuarios/${usuarioId}/reativar`, { method: 'POST' })
}
