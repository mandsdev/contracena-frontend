import { useCallback, useEffect, useState } from 'react'
import { buscarDenuncias, buscarSuspensos, decidirDenuncia, reativarConta } from '../api.ts'
import type { DenunciaNaModeracao, PessoaNaModeracao } from '../api.ts'
import Avatar from '../components/Avatar.tsx'
import './ModeracaoPage.css'

type Aba = 'aberta' | 'resolvida' | 'suspensos'

function dataCurta(texto: string | null) {
  if (!texto) return ''
  const data = new Date(texto.replace(' ', 'T') + 'Z')
  if (Number.isNaN(data.getTime())) return texto
  return data.toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: '2-digit', hour: '2-digit', minute: '2-digit' })
}

function nomeLimpo(pessoa: PessoaNaModeracao | null) {
  return pessoa ? pessoa.nome.replace(' (teste)', '') : 'Conta excluída'
}

function ModeracaoPage() {
  const [aba, setAba] = useState<Aba>('aberta')
  const [denuncias, setDenuncias] = useState<DenunciaNaModeracao[]>([])
  const [suspensos, setSuspensos] = useState<PessoaNaModeracao[]>([])
  const [abertas, setAbertas] = useState(0)
  const [status, setStatus] = useState<'carregando' | 'pronto' | 'erro'>('carregando')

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
          Mode<span className="main-title-red">ração</span>
        </h1>
        <p className="matches-subtitle">Só você vê esta página. Aqui chegam as denúncias feitas no Contracena.</p>
      </header>

      <nav className="legal-abas moderacao-abas" aria-label="Seções da moderação">
        <button className={aba === 'aberta' ? 'legal-aba ativa' : 'legal-aba'} onClick={() => trocarAba('aberta')}>
          Abertas{abertas > 0 ? ` (${abertas})` : ''}
        </button>
        <button className={aba === 'resolvida' ? 'legal-aba ativa' : 'legal-aba'} onClick={() => trocarAba('resolvida')}>
          Resolvidas
        </button>
        <button className={aba === 'suspensos' ? 'legal-aba ativa' : 'legal-aba'} onClick={() => trocarAba('suspensos')}>
          Contas suspensas
        </button>
      </nav>

      {status === 'carregando' && <p className="moderacao-vazio">Carregando...</p>}
      {status === 'erro' && <p className="moderacao-vazio">Não consegui carregar agora. Tenta de novo?</p>}

      {status === 'pronto' && aba !== 'suspensos' && denuncias.length === 0 && (
        <p className="moderacao-vazio">
          {aba === 'aberta' ? 'Nenhuma denúncia esperando. Tudo tranquilo por aqui.' : 'Nenhuma denúncia resolvida ainda.'}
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
      setErro(falha instanceof Error ? falha.message : 'Não deu certo. Tenta de novo?')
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
                ? `${alvo.denunciasRecebidas} ${alvo.denunciasRecebidas === 1 ? 'denúncia recebida' : 'denúncias recebidas'}`
                : ''}
              {alvo?.suspensoEm ? ' · conta suspensa' : ''}
            </p>
          </div>
        </div>
        <span className="denuncia-motivo">{denuncia.motivoTexto}</span>
      </div>

      {denuncia.detalhes ? (
        <blockquote className="denuncia-detalhes">{denuncia.detalhes}</blockquote>
      ) : (
        <p className="denuncia-sem-detalhes">Sem detalhes escritos.</p>
      )}

      <p className="denuncia-meta">
        Denunciado por {nomeLimpo(denuncia.denunciante)} em {dataCurta(denuncia.criadaEm)}
      </p>

      {denuncia.conversa.length > 0 && (
        <div className="denuncia-conversa">
          <button className="denuncia-link" onClick={() => setVerConversa((v) => !v)} aria-expanded={verConversa}>
            {verConversa ? 'Esconder conversa' : `Ver as últimas ${denuncia.conversa.length} mensagens`}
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
            placeholder="Anotação para você mesma (opcional)"
            maxLength={500}
            rows={2}
            aria-label="Anotação da moderação"
          />
          {erro && <p className="signup-error">{erro}</p>}
          {confirmarSuspensao ? (
            <div className="denuncia-confirmar">
              <p>
                Suspender <strong>{nomeLimpo(alvo)}</strong>? A pessoa sai na hora, não consegue mais entrar e some do
                site para todo mundo. Dá para reativar depois.
              </p>
              <div className="denuncia-botoes">
                <button className="perfil-botao" onClick={() => setConfirmarSuspensao(false)} disabled={enviando}>
                  Cancelar
                </button>
                <button className="perfil-botao vermelho" onClick={() => decidir('suspender')} disabled={enviando}>
                  {enviando ? 'Suspendendo...' : 'Sim, suspender'}
                </button>
              </div>
            </div>
          ) : (
            <div className="denuncia-botoes">
              <button className="perfil-botao" onClick={() => decidir('arquivar')} disabled={enviando}>
                Arquivar (sem problema)
              </button>
              {alvo && !alvo.suspensoEm && (
                <button className="perfil-botao vermelho" onClick={() => setConfirmarSuspensao(true)} disabled={enviando}>
                  Suspender conta
                </button>
              )}
            </div>
          )}
        </div>
      ) : (
        <p className={denuncia.decisao === 'suspensa' ? 'denuncia-resultado suspensa' : 'denuncia-resultado'}>
          {denuncia.decisao === 'suspensa' ? 'Conta suspensa' : 'Arquivada'} em {dataCurta(denuncia.resolvidaEm)}
          {denuncia.nota ? ` · ${denuncia.nota}` : ''}
        </p>
      )}
    </li>
  )
}

function ListaDeSuspensos({ pessoas, onReativada }: { pessoas: PessoaNaModeracao[]; onReativada: () => void }) {
  const [reativando, setReativando] = useState<number | null>(null)

  if (pessoas.length === 0) return <p className="moderacao-vazio">Nenhuma conta suspensa.</p>

  return (
    <ul className="moderacao-lista">
      {pessoas.map((pessoa) => (
        <li key={pessoa.id} className="denuncia suspenso">
          <div className="denuncia-pessoa">
            <Avatar nome={pessoa.nome} fotoUrl={pessoa.fotoUrl} tamanho={40} />
            <div>
              <p className="denuncia-nome">{nomeLimpo(pessoa)}</p>
              <p className="denuncia-meta">
                Suspensa em {dataCurta(pessoa.suspensoEm)} · {pessoa.denunciasRecebidas}{' '}
                {pessoa.denunciasRecebidas === 1 ? 'denúncia' : 'denúncias'}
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
            {reativando === pessoa.id ? 'Reativando...' : 'Reativar'}
          </button>
        </li>
      ))}
    </ul>
  )
}

export default ModeracaoPage
