import { EMAIL_DE_CONTATO, RESPONSAVEL } from './config.ts'

function Privacidade() {
  return (
    <>
      <p className="legal-intro">
        Sua privacidade importa. Aqui está, sem rodeios, quais dados o Contracena guarda, para quê, quem pode ver e
        como você controla tudo isso. Esta política segue a Lei Geral de Proteção de Dados (LGPD, Lei nº 13.709/2018).
      </p>

      <h2>1. Quem cuida dos seus dados</h2>
      <p>
        O responsável pelos seus dados (o "controlador", no termo da lei) é {RESPONSAVEL}. Para qualquer assunto sobre
        privacidade, escreva para <strong>{EMAIL_DE_CONTATO}</strong>.
      </p>

      <h2>2. Quais dados guardamos</h2>
      <h3>Que você informa</h3>
      <ul>
        <li>
          <strong>Cadastro:</strong> nome, e-mail, senha e os gêneros de filme que você escolhe. A senha nunca é guardada
          como você digitou: ela é transformada num código que não dá para desfazer (hash).
        </li>
        <li>
          <strong>Perfil:</strong> foto, banner, descrição, pronomes, cidade e destaques. Tudo isso é opcional.
        </li>
        <li>
          <strong>Atividade:</strong> seus favoritos, os matches que você dá, as mensagens das conversas, as sessões que
          você abre e o que você escreve no chat delas.
        </li>
        <li>
          <strong>Segurança:</strong> quem você bloqueou e as denúncias que você fez, com o motivo e os detalhes que
          escreveu.
        </li>
      </ul>
      <h3>Que são gerados automaticamente</h3>
      <ul>
        <li>A data em que você criou a conta e em que aceitou estes documentos.</li>
        <li>Um código de acesso que mantém você logada(o), guardado no seu navegador (veja a Política de cookies).</li>
        <li>
          Registros técnicos do servidor, como endereço IP e páginas acessadas, usados só para resolver erros e proteger
          o site.
        </li>
      </ul>
      <p>
        O Contracena <strong>não</strong> pede documentos, telefone, endereço ou dados de pagamento, e não usa
        ferramentas de propaganda ou de rastreamento.
      </p>

      <h2>3. Para que usamos</h2>
      <ul>
        <li>Criar e manter sua conta e fazer o site funcionar.</li>
        <li>Calcular a sua sintonia com outras pessoas a partir dos favoritos e gêneros.</li>
        <li>Entregar mensagens, matches e sessões de assistir junto.</li>
        <li>Proteger a comunidade: analisar denúncias, aplicar bloqueios e evitar abusos.</li>
      </ul>
      <p>
        Usamos esses dados porque eles são necessários para entregar o serviço que você pediu ao criar a conta, e para
        manter o site seguro, que é um interesse legítimo de todo mundo que usa o Contracena.
      </p>

      <h2>4. Quem pode ver o quê</h2>
      <ul>
        <li>
          <strong>Pessoas logadas</strong> podem ver seu perfil: nome, foto, banner, descrição, pronomes, cidade,
          destaques, gêneros e quantos favoritos você tem.
        </li>
        <li>
          <strong>Seu e-mail nunca aparece</strong> para outras pessoas.
        </li>
        <li>
          <strong>Mensagens</strong> só aparecem para quem está na conversa. O chat de uma sessão aparece para quem
          entrar nela, ou seja, você e seus matches.
        </li>
        <li>
          <strong>Quem você bloqueia</strong> deixa de ver seu perfil, suas conversas e suas sessões.
        </li>
      </ul>
      <p>
        Por questões técnicas e de segurança, quem administra o Contracena tem acesso ao banco de dados. Ele só é
        consultado quando necessário, por exemplo, para analisar uma denúncia. <strong>Não vendemos nem alugamos seus
        dados para ninguém.</strong>
      </p>

      <h2>5. Serviços de outras empresas</h2>
      <p>Para mostrar alguns conteúdos, o seu navegador se conecta direto a estes serviços:</p>
      <ul>
        <li>
          <strong>TMDB:</strong> pôsteres e imagens dos filmes e séries.
        </li>
        <li>
          <strong>YouTube (Google):</strong> trailers, capas e vídeos das sessões. Usamos o modo de privacidade aprimorada do
          YouTube, que evita cookies até você dar play.
        </li>
        <li>
          <strong>Google Drive:</strong> só quando uma sessão usa um vídeo do Drive.
        </li>
        <li>
          <strong>Google Fonts:</strong> as fontes do site.
        </li>
      </ul>
      <p>
        Esses serviços recebem informações técnicas, como seu endereço IP, e seguem as próprias políticas de
        privacidade. O Contracena não envia para eles seus dados de cadastro.
      </p>
      <p>
        <strong>Onde os dados ficam:</strong> o servidor e o banco de dados do Contracena estão na Railway, uma empresa
        de hospedagem, em servidores nos Estados Unidos. Por isso, seus dados são transferidos para fora do Brasil, o que
        a LGPD permite quando é necessário para entregar o serviço que você pediu.
      </p>

      <h2>6. Por quanto tempo guardamos</h2>
      <p>
        Seus dados ficam guardados enquanto sua conta existir. Quando você exclui a conta, apagamos seu perfil, fotos,
        favoritos, matches, mensagens e sessões. As denúncias que você fez continuam guardadas,{' '}
        <strong>sem ligação com você</strong>, porque ajudam a proteger outras pessoas.
      </p>

      <h2>7. Como protegemos</h2>
      <ul>
        <li>Senhas guardadas só como hash, com um método feito para dificultar ataques.</li>
        <li>Códigos de acesso aleatórios e difíceis de adivinhar.</li>
        <li>Fotos verificadas antes de serem salvas, para impedir arquivos disfarçados.</li>
        <li>Conexão criptografada (HTTPS).</li>
      </ul>
      <p>
        Nenhum sistema é 100% invulnerável. Se acontecer algum incidente de segurança que possa te afetar, você será
        avisada(o) e a Autoridade Nacional de Proteção de Dados (ANPD) também, como a lei manda.
      </p>

      <h2>8. Seus direitos</h2>
      <p>Pela LGPD, você pode, a qualquer momento:</p>
      <ul>
        <li>
          <strong>Ver e baixar seus dados:</strong> no seu Perfil, em "Baixar meus dados".
        </li>
        <li>
          <strong>Corrigir seus dados:</strong> no seu Perfil, em "Editar perfil".
        </li>
        <li>
          <strong>Apagar tudo:</strong> no seu Perfil, em "Excluir conta".
        </li>
        <li>
          <strong>Tirar dúvidas, pedir explicações ou reclamar:</strong> escrevendo para {EMAIL_DE_CONTATO}. Se não
          ficar satisfeita(o), você também pode procurar a ANPD.
        </li>
      </ul>

      <h2>9. Idade mínima</h2>
      <p>
        O Contracena é só para maiores de 18 anos. Não coletamos dados de crianças e adolescentes de propósito. Se
        descobrirmos uma conta assim, ela será excluída.
      </p>

      <h2>10. Mudanças nesta política</h2>
      <p>
        Se esta política mudar, a data no topo será atualizada. Mudanças importantes serão avisadas dentro do site.
      </p>
    </>
  )
}

export default Privacidade
