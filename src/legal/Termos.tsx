import { EMAIL_DE_CONTATO, RESPONSAVEL } from './config.ts'

function Termos() {
  return (
    <>
      <p className="legal-intro">
        Que bom ter você por aqui. Estes termos explicam as regras do Contracena: o que você pode esperar da gente e o
        que a gente espera de você. Ao criar uma conta, você concorda com eles.
      </p>

      <h2>1. O que é o Contracena</h2>
      <p>
        O Contracena é um site para descobrir filmes e séries, montar sua lista de favoritos e conhecer pessoas com um
        gosto parecido com o seu. Dá para dar match, conversar e assistir vídeos juntos em tempo real. O Contracena é
        mantido por {RESPONSAVEL}.
      </p>

      <h2>2. Quem pode usar</h2>
      <p>
        Você precisa ter <strong>18 anos ou mais</strong> para criar uma conta. Como o site conecta pessoas que não se
        conhecem, essa regra existe para proteger crianças e adolescentes. Se a gente descobrir que uma conta é de
        alguém mais novo, ela será excluída.
      </p>

      <h2>3. Sua conta</h2>
      <ul>
        <li>Use seu nome de verdade ou um apelido, mas não finja ser outra pessoa.</li>
        <li>Guarde sua senha só para você. Tudo o que acontece na sua conta é responsabilidade sua.</li>
        <li>Você pode excluir sua conta quando quiser, pela página do seu Perfil.</li>
      </ul>

      <h2>4. Como se comportar</h2>
      <p>O Contracena só funciona se todo mundo se sentir à vontade. Por isso, não é permitido:</p>
      <ul>
        <li>assediar, ameaçar, humilhar ou discriminar qualquer pessoa;</li>
        <li>mandar conteúdo sexual, violento ou ofensivo, ou pedir esse tipo de conteúdo;</li>
        <li>mandar spam, golpes, propaganda ou links suspeitos;</li>
        <li>criar perfis falsos ou usar a foto de outra pessoa sem autorização;</li>
        <li>tentar invadir, sobrecarregar ou atrapalhar o funcionamento do site.</li>
      </ul>
      <p>
        Se alguém te incomodar, use <strong>Bloquear</strong> ou <strong>Denunciar</strong> na conversa. As denúncias
        são analisadas e contas que desrespeitarem estes termos podem ser suspensas ou excluídas.
      </p>

      <h2>5. Assistir junto</h2>
      <p>
        Nas sessões você pode assistir vídeos do YouTube e do Google Drive com seus matches. Use só vídeos que vocês
        têm o direito de assistir e compartilhar, como vídeos públicos do YouTube ou arquivos que são seus.{' '}
        <strong>Não é permitido compartilhar filmes, séries ou qualquer conteúdo pirata.</strong> Os vídeos do YouTube
        também seguem as regras do próprio YouTube.
      </p>

      <h2>6. O que você publica</h2>
      <p>
        Sua foto, banner, descrição, mensagens e o resto do que você coloca no Contracena continuam sendo seus. Você só
        autoriza o site a guardar e mostrar esse conteúdo para as pessoas certas, do jeito descrito na nossa Política
        de privacidade. Não publique nada que não seja seu ou que você não tenha permissão para usar.
      </p>

      <h2>7. Informações de filmes e séries</h2>
      <p>
        Os dados, pôsteres e trailers dos filmes e séries vêm do TMDB (The Movie Database), e as informações de onde
        assistir vêm do JustWatch. Esses conteúdos pertencem aos seus donos. O Contracena usa a API do TMDB, mas não é
        endossado nem certificado pelo TMDB.
      </p>

      <h2>8. Limites do serviço</h2>
      <p>
        A gente se esforça para o Contracena funcionar bem, mas ele pode ficar fora do ar, ter erros ou mudar com o
        tempo. As recomendações e a sintonia entre pessoas são palpites feitos a partir dos favoritos, e não garantias.
        O Contracena não se responsabiliza pelo que as pessoas dizem ou fazem nas conversas e nos encontros fora do
        site. Tome cuidado ao compartilhar informações pessoais com quem você acabou de conhecer.
      </p>

      <h2>9. Mudanças nestes termos</h2>
      <p>
        Se estes termos mudarem, a data no topo da página será atualizada. Se a mudança for importante, avisaremos
        dentro do site.
      </p>

      <h2>10. Lei e contato</h2>
      <p>
        Estes termos seguem as leis do Brasil. Dúvidas, sugestões ou problemas? Escreva para{' '}
        <strong>{EMAIL_DE_CONTATO}</strong>.
      </p>
    </>
  )
}

export default Termos
