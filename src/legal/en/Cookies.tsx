import { EMAIL_DE_CONTATO } from '../config.ts'

function Cookies() {
  return (
    <>
      <p className="legal-intro">
        Cookies are small files that websites store in your browser. Here is everything Contracena stores on your device
        and what other services may store when you use the site.
      </p>
      <p className="legal-aviso-traducao">
        This is a translation of the original Portuguese text. If there is any difference, the Portuguese version
        prevails.
      </p>

      <h2>1. What Contracena itself stores</h2>
      <p>
        Contracena <strong>doesn't use cookies</strong>. It only stores these items in your browser's local storage
        ("localStorage", which works a lot like a cookie):
      </p>
      <div className="legal-tabela">
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>What it's for</th>
              <th>How long it lasts</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>
                <code>contracena-token</code>
              </td>
              <td>Keeping you signed in between visits.</td>
              <td>Until you click "Sign out" or delete your account.</td>
            </tr>
            <tr>
              <td>
                <code>contracena-idioma</code>
              </td>
              <td>Remembering the language you chose.</td>
              <td>Until you change the language or clear the site's data.</td>
            </tr>
            <tr>
              <td>
                <code>contracena-tema</code>
              </td>
              <td>Remembering whether you prefer light or dark mode.</td>
              <td>Until you change the theme or clear the site's data.</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p>
        <code>contracena-token</code> is <strong>essential</strong>: without it, you'd have to sign in again every time
        you opened a page. The other two only store your language and theme choices. None of them identify or track you,
        so they don't need consent and no annoying cookie banner shows up on the screen.
      </p>

      <h2>2. What we don't do</h2>
      <ul>
        <li>We don't use advertising cookies.</li>
        <li>We don't use analytics or tracking tools, such as Google Analytics or the Facebook pixel.</li>
        <li>We don't follow you on other websites.</li>
      </ul>

      <h2>3. Services from other companies</h2>
      <p>Some parts of the site load content from other services, which may store their own cookies:</p>
      <ul>
        <li>
          <strong>YouTube:</strong> in trailers and sessions. We use privacy-enhanced mode, in which YouTube only stores
          cookies after the video starts playing.
        </li>
        <li>
          <strong>Google Drive:</strong> when a session plays a Drive video.
        </li>
      </ul>
      <p>These cookies are controlled by Google, follow its privacy policy and are not read by Contracena.</p>

      <h2>4. How to delete them</h2>
      <p>
        To delete what Contracena stores, just click <strong>Sign out</strong>. You can also clear site data and cookies
        in your browser settings at any time. If you do, you'll just need to sign in again.
      </p>

      <h2>5. Contact</h2>
      <p>
        Questions? Write to <strong>{EMAIL_DE_CONTATO}</strong>.
      </p>
    </>
  )
}

export default Cookies
