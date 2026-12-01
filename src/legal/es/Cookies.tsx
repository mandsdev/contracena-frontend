import { EMAIL_DE_CONTATO } from '../config.ts'

function Cookies() {
  return (
    <>
      <p className="legal-intro">
        Las cookies son pequeños archivos que los sitios guardan en tu navegador. Aquí está todo lo que Contracena guarda
        en tu dispositivo y lo que otros servicios pueden guardar cuando usas el sitio.
      </p>
      <p className="legal-aviso-traducao">
        Esta es una traducción del texto original en portugués. Si hay alguna diferencia, vale la versión en portugués.
      </p>

      <h2>1. Lo que guarda Contracena</h2>
      <p>
        Contracena <strong>no usa cookies</strong>. Solo guarda esta información en el almacenamiento local de tu
        navegador (el "localStorage", que funciona parecido a una cookie):
      </p>
      <div className="legal-tabela">
        <table>
          <thead>
            <tr>
              <th>Nombre</th>
              <th>Para qué sirve</th>
              <th>Cuánto dura</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>
                <code>contracena-token</code>
              </td>
              <td>Mantener tu sesión iniciada entre una visita y otra.</td>
              <td>Hasta que hagas clic en "Salir" o elimines la cuenta.</td>
            </tr>
            <tr>
              <td>
                <code>contracena-idioma</code>
              </td>
              <td>Recordar el idioma que elegiste.</td>
              <td>Hasta que cambies de idioma o borres los datos del sitio.</td>
            </tr>
            <tr>
              <td>
                <code>contracena-tema</code>
              </td>
              <td>Recordar si prefieres el modo claro o el nocturno.</td>
              <td>Hasta que cambies el tema o borres los datos del sitio.</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p>
        <code>contracena-token</code> es <strong>esencial</strong>: sin él, tendrías que entrar de nuevo cada vez que
        abrieras una página. Los otros dos solo guardan tus elecciones de idioma y de tema. Ninguno sirve para
        identificarte ni seguirte, por eso no necesitan consentimiento y no aparece ningún molesto aviso de cookies en la
        pantalla.
      </p>

      <h2>2. Lo que no hacemos</h2>
      <ul>
        <li>No usamos cookies de publicidad.</li>
        <li>No usamos herramientas de análisis ni de rastreo, como Google Analytics o el píxel de Facebook.</li>
        <li>No te seguimos en otros sitios.</li>
      </ul>

      <h2>3. Servicios de otras empresas</h2>
      <p>Algunas partes del sitio cargan contenido de otros servicios, que pueden guardar sus propias cookies:</p>
      <ul>
        <li>
          <strong>YouTube:</strong> en los tráileres y en las sesiones. Usamos el modo de privacidad mejorada, en el que
          YouTube solo guarda cookies después de que el video empieza a reproducirse.
        </li>
        <li>
          <strong>Google Drive:</strong> cuando una sesión reproduce un video de Drive.
        </li>
      </ul>
      <p>Estas cookies las controla Google, siguen su política de privacidad y Contracena no las lee.</p>

      <h2>4. Cómo borrarlas</h2>
      <p>
        Para borrar lo que guarda Contracena, basta con hacer clic en <strong>Salir</strong>. También puedes borrar los
        datos de sitios y las cookies en la configuración de tu navegador en cualquier momento. Si lo haces, solo tendrás
        que entrar de nuevo a tu cuenta.
      </p>

      <h2>5. Contacto</h2>
      <p>
        ¿Dudas? Escribe a <strong>{EMAIL_DE_CONTATO}</strong>.
      </p>
    </>
  )
}

export default Cookies
