import { EMAIL_DE_CONTATO } from './config.ts'

function Cookies() {
  return (
    <>
      <p className="legal-intro">
        Cookies são pequenos arquivos que os sites guardam no seu navegador. Aqui está tudo o que o Contracena guarda
        no seu aparelho e o que outros serviços podem guardar quando você usa o site.
      </p>

      <h2>1. O que o próprio Contracena guarda</h2>
      <p>
        O Contracena <strong>não usa cookies</strong>. Ele guarda só estas informações no armazenamento local do seu
        navegador (o "localStorage", que funciona parecido com um cookie):
      </p>
      <div className="legal-tabela">
        <table>
          <thead>
            <tr>
              <th>Nome</th>
              <th>Para que serve</th>
              <th>Quanto tempo dura</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>
                <code>contracena-token</code>
              </td>
              <td>Manter você logada(o) entre uma visita e outra.</td>
              <td>Até você clicar em "Sair" ou excluir a conta.</td>
            </tr>
            <tr>
              <td>
                <code>contracena-idioma</code>
              </td>
              <td>Lembrar o idioma que você escolheu.</td>
              <td>Até você trocar de idioma ou apagar os dados do site.</td>
            </tr>
            <tr>
              <td>
                <code>contracena-tema</code>
              </td>
              <td>Lembrar se você prefere o modo claro ou o noturno.</td>
              <td>Até você trocar o tema ou apagar os dados do site.</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p>
        O <code>contracena-token</code> é <strong>essencial</strong>: sem ele, você teria que entrar de novo toda vez
        que abrisse uma página. Os outros dois só guardam as suas escolhas de idioma e de tema. Nenhum deles serve para
        te identificar ou te acompanhar, por isso não precisam de consentimento e não aparece nenhum aviso de cookies
        chato na tela.
      </p>

      <h2>2. O que não fazemos</h2>
      <ul>
        <li>Não usamos cookies de propaganda.</li>
        <li>Não usamos ferramentas de análise ou de rastreamento, como Google Analytics ou pixel do Facebook.</li>
        <li>Não acompanhamos você em outros sites.</li>
      </ul>

      <h2>3. Serviços de outras empresas</h2>
      <p>Algumas partes do site carregam conteúdo de outros serviços, que podem guardar os próprios cookies:</p>
      <ul>
        <li>
          <strong>YouTube:</strong> nos trailers e nas sessões. Usamos o modo de privacidade aprimorada, em que o YouTube
          só guarda cookies depois que o vídeo começa a tocar.
        </li>
        <li>
          <strong>Google Drive:</strong> quando uma sessão toca um vídeo do Drive.
        </li>
      </ul>
      <p>
        Esses cookies são controlados pelo Google, seguem a política de privacidade dele e não são lidos pelo
        Contracena.
      </p>

      <h2>4. Como apagar</h2>
      <p>
        Para apagar o que o Contracena guarda, basta clicar em <strong>Sair</strong>. Você também pode apagar os dados
        de sites e os cookies nas configurações do seu navegador a qualquer momento. Se fizer isso, só vai precisar
        entrar na sua conta de novo.
      </p>

      <h2>5. Contato</h2>
      <p>
        Dúvidas? Escreva para <strong>{EMAIL_DE_CONTATO}</strong>.
      </p>
    </>
  )
}

export default Cookies
