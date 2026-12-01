import { useCallback, useEffect, useState } from 'react'
import { baixarBackup, buscarDenuncias, buscarSuspensos, decidirDenuncia, reativarConta } from '../api.ts'
import type { DenunciaNaModeracao, PessoaNaModeracao } from '../api.ts'
import Avatar from '../components/Avatar.tsx'
import { LOCALE, idiomaAtual } from '../i18n/idioma.ts'
import { traduzirTexto } from '../i18n/traduzir.ts'
import { useIdioma } from '../i18n/useIdioma.ts'
import './ModeracaoPage.css'

type Aba = 'aberta' | 'resolvida' | 'suspensos'

function dataCurta(texto: string | null) {
  if (!texto) return ''
  const data = new Date(texto.replace(' ', 'T') + 'Z')
  if (Number.isNaN(data.getTime())) return texto
  return data.toLocaleString(LOCALE[idiomaAtual()], { day: '2-digit', month: '2-digit', year: '2-digit', hour: '2-digit', minute: '2-digit' })
}

function nomeLimpo(pessoa: PessoaNaModeracao | null) {
  return pessoa ? pessoa.nome.replace(' (teste)', '') : traduzirTexto('Conta excluída')
}

function ModeracaoPage() {
  const { t } = useIdioma()
  const [aba, setAba] = useState<Aba>('aberta')
  const [denuncias, setDenuncias] = useState<DenunciaNaModeracao[]>([])
  const [suspensos, setSuspensos] = useState<PessoaNaModeracao[]>([])
  const [abertas, setAbertas] = useState(0)
  const [status, setStatus] = useState<'carregando' | 'pronto' | 'erro'>('carregando')
  const [gerandoBackup, setGerandoBackup] = useState(false)
  const [erroDoBackup, setErroDoBackup] = useState('')

  async function aoBaixarBackup() {
    setGerandoBackup(true)
    setErroDoBackup('')
    try {
      await baixarBackup()
    } catch (falha) {
      setErroDoBackup(falha instanceof Error ? falha.message : t('Não consegui gerar o backup agora. Tenta de novo?'))
    } finally {
      setGerandoBackup(false)
    }
  }

  const carregar = useCallback(async (qual: Aba) => {
    try {
      if (qual === 'suspensos') {
        setSuspensos(await buscarSuspensos())
        const resumo = await buscarDenuncias('aberta')
        setAbertas(resumo.abertas)
      } else {
        const resposta = await buscarDenuncias(qual)
        setDenuncias(resposta.denuncias)
        setAbertas(resposta.abertas)
      }
      setStatus('pronto')
    } catch {
      setStatus('erro')
    }
  }, [])

  useEffect(() => {
    carregar(aba)
  }, [aba, carregar])

  function trocarAba(nova: Aba) {
    if (nova === aba) return
    setStatus('carregando')
    setAba(nova)
  }

  return (
    <section className="moderacao">
      <header className="matches-header moderacao-header">
        <h1 className="matches-title">
          {t('Mode')}
          <span className="main-title-red">{t('ração')}</span>
        </h1>
        <p className="matches-subtitle">{t('Só você vê esta página. Aqui chegam as denúncias feitas no Contracena.')}</p>
      </header>

      <div className="moderacao-backup">
        <div>
          <h2 className="conta-subtitulo">{t('Backup')}</h2>
          <p className="conta-texto">
            {t('Baixa uma cópia do banco e das fotos. Guarde fora do Railway, no seu computador ou no Google Drive. O ideal é baixar uma vez por semana.')}
          </p>
          <p className="conta-texto">
            {t('O arquivo tem dados pessoais dos usuários: não compartilhe e não suba para o GitHub.')}
          </p>
        </div>
        <button className="perfil-botao vermelho" onClick={aoBaixarBackup} disabled={gerandoBackup}>
          {gerandoBackup ? t('Preparando...') : t('Baixar backup')}
        </button>
        {erroDoBackup && <p className="signup-error">{erroDoBackup}</p>}
      </div>

      <nav className="legal-abas moderacao-abas" aria-label={t('Seções da moderação')}>
        <button className={aba === 'aberta' ? 'legal-aba ativa' : 'legal-aba'} onClick={() => trocarAba('aberta')}>
          {t('Abertas')}
          {abertas > 0 ? ` (${abertas})` : ''}
        </button>
        <button className={aba === 'resolvida' ? 'legal-aba ativa' : 'legal-aba'} onClick={() => trocarAba('resolvida')}>
          {t('Resolvidas')}
        </button>
        <button className={aba === 'suspensos' ? 'legal-aba ativa' : 'legal-aba'} onClick={() => trocarAba('suspensos')}>
          {t('Contas suspensas')}
        </button>
      </nav>

      {status === 'carregando' && <p className="moderacao-vazio">{t('Carregando...')}</p>}
      {status === 'erro' && <p className="moderacao-vazio">{t('Não consegui carregar agora. Tenta de novo?')}</p>}

      {status === 'pronto' && aba !== 'suspensos' && denuncias.length === 0 && (
        <p className="moderacao-vazio">
          {aba === 'aberta' ? t('Nenhuma denúncia esperando. Tudo tranquilo por aqui.') : t('Nenhuma denúncia resolvida ainda.')}
        </p>
      )}

      {status === 'pronto' && aba !== 'suspensos' && (
        <ul className="moderacao-lista">
          {denuncias.map((denuncia) => (
            <CartaoDeDenuncia key={denuncia.id} denuncia={denuncia} onResolvida={() => carregar(aba)} />
          ))}
        </ul>
      )}

      {status === 'pronto' && aba === 'suspensos' && (
        <ListaDeSuspensos pessoas={suspensos} onReativada={() => carregar('suspensos')} />
      )}
    </section>
  )
}

function CartaoDeDenuncia({ denuncia, onResolvida }: { denuncia: DenunciaNaModeracao; onResolvida: () => void }) {
  const { t } = useIdioma()
  const [nota, setNota] = useState('')
  const [verConversa, setVerConversa] = useState(false)
  const [confirmarSuspensao, setConfirmarSuspensao] = useState(false)
  const [enviando, setEnviando] = useState(false)
  const [erro, setErro] = useState('')
  const alvo = denuncia.denunciado

  async function decidir(acao: 'arquivar' | 'suspender') {
    setEnviando(true)
    setErro('')
    try {
      await decidirDenuncia(denuncia.id, acao, nota)
      onResolvida()
    } catch (falha) {
      setErro(falha instanceof Error ? falha.message : t('Não deu certo. Tenta de novo?'))
      setEnviando(false)
    }
  }

  return (
    <li className="denuncia">
      <div className="denuncia-topo">
        <div className="denuncia-pessoa">
          <Avatar nome={alvo?.nome ?? '?'} fotoUrl={alvo?.fotoUrl} tamanho={48} />
          <div>
            <p className="denuncia-nome">{nomeLimpo(alvo)}</p>
            <p className="denuncia-meta">
              {alvo
                ? t(alvo.denunciasRecebidas === 1 ? '{n} denúncia recebida' : '{n} denúncias recebidas', {
                    n: alvo.denunciasRecebidas,
                  })
                : ''}
              {alvo?.suspensoEm ? ` · ${t('conta suspensa')}` : ''}
            </p>
          </div>
        </div>
        <span className="denuncia-motivo">{t(denuncia.motivoTexto)}</span>
      </div>

      {denuncia.detalhes ? (
        <blockquote className="denuncia-detalhes">{denuncia.detalhes}</blockquote>
      ) : (
        <p className="denuncia-sem-detalhes">{t('Sem detalhes escritos.')}</p>
      )}

      <p className="denuncia-meta">
        {t('Denunciado por {nome} em {data}', { nome: nomeLimpo(denuncia.denunciante), data: dataCurta(denuncia.criadaEm) })}
      </p>

      {denuncia.conversa.length > 0 && (
        <div className="denuncia-conversa">
          <button className="denuncia-link" onClick={() => setVerConversa((v) => !v)} aria-expanded={verConversa}>
            {verConversa ? t('Esconder conversa') : t('Ver as últimas {n} mensagens', { n: denuncia.conversa.length })}
          </button>
          {verConversa && (
            <ol className="denuncia-mensagens">
              {denuncia.conversa.map((m) => (
                <li key={m.id} className={m.doDenunciado ? 'do-denunciado' : ''}>
                  <span className="denuncia-autor">
                    {m.doDenunciado ? nomeLimpo(denuncia.denunciado) : nomeLimpo(denuncia.denunciante)}
                  </span>
                  <p>{m.texto}</p>
                </li>
              ))}
            </ol>
          )}
        </div>
      )}

      {denuncia.status === 'aberta' ? (
        <div className="denuncia-decisao">
          <textarea
            value={nota}
            onChange={(e) => setNota(e.target.value)}
            placeholder={t('Anotação para você mesma (opcional)')}
            maxLength={500}
            rows={2}
            aria-label={t('Anotação da moderação')}
          />
          {erro && <p className="signup-error">{erro}</p>}
          {confirmarSuspensao ? (
            <div className="denuncia-confirmar">
              <p>
                {t('Suspender')} <strong>{nomeLimpo(alvo)}</strong>
                {t('? A pessoa sai na hora, não consegue mais entrar e some do site para todo mundo. Dá para reativar depois.')}
              </p>
              <div className="denuncia-botoes">
                <button className="perfil-botao" onClick={() => setConfirmarSuspensao(false)} disabled={enviando}>
                  {t('Cancelar')}
                </button>
                <button className="perfil-botao vermelho" onClick={() => decidir('suspender')} disabled={enviando}>
                  {enviando ? t('Suspendendo...') : t('Sim, suspender')}
                </button>
              </div>
            </div>
          ) : (
            <div className="denuncia-botoes">
              <button className="perfil-botao" onClick={() => decidir('arquivar')} disabled={enviando}>
                {t('Arquivar (sem problema)')}
              </button>
              {alvo && !alvo.suspensoEm && (
                <button className="perfil-botao vermelho" onClick={() => setConfirmarSuspensao(true)} disabled={enviando}>
                  {t('Suspender conta')}
                </button>
              )}
            </div>
          )}
        </div>
      ) : (
        <p className={denuncia.decisao === 'suspensa' ? 'denuncia-resultado suspensa' : 'denuncia-resultado'}>
          {t(denuncia.decisao === 'suspensa' ? 'Conta suspensa em {data}' : 'Arquivada em {data}', {
            data: dataCurta(denuncia.resolvidaEm),
          })}
          {denuncia.nota ? ` · ${denuncia.nota}` : ''}
        </p>
      )}
    </li>
  )
}

function ListaDeSuspensos({ pessoas, onReativada }: { pessoas: PessoaNaModeracao[]; onReativada: () => void }) {
  const { t } = useIdioma()
  const [reativando, setReativando] = useState<number | null>(null)

  if (pessoas.length === 0) return <p className="moderacao-vazio">{t('Nenhuma conta suspensa.')}</p>

  return (
    <ul className="moderacao-lista">
      {pessoas.map((pessoa) => (
        <li key={pessoa.id} className="denuncia suspenso">
          <div className="denuncia-pessoa">
            <Avatar nome={pessoa.nome} fotoUrl={pessoa.fotoUrl} tamanho={40} />
            <div>
              <p className="denuncia-nome">{nomeLimpo(pessoa)}</p>
              <p className="denuncia-meta">
                {t(pessoa.denunciasRecebidas === 1 ? 'Suspensa em {data} · {n} denúncia' : 'Suspensa em {data} · {n} denúncias', {
                  data: dataCurta(pessoa.suspensoEm),
                  n: pessoa.denunciasRecebidas,
                })}
              </p>
            </div>
          </div>
          <button
            className="perfil-botao"
            disabled={reativando === pessoa.id}
            onClick={async () => {
              setReativando(pessoa.id)
              try {
                await reativarConta(pessoa.id)
                onReativada()
              } finally {
                setReativando(null)
              }
            }}
          >
            {reativando === pessoa.id ? t('Reativando...') : t('Reativar')}
          </button>
        </li>
      ))}
    </ul>
  )
}

export default ModeracaoPage
