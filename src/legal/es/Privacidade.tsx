import { EMAIL_DE_CONTATO, RESPONSAVEL } from '../config.ts'

function Privacidade() {
  return (
    <>
      <p className="legal-intro">
        Tu privacidad importa. Aquí está, sin rodeos, qué datos guarda Contracena, para qué, quién puede verlos y cómo
        controlas todo eso. Esta política sigue la Ley General de Protección de Datos de Brasil (LGPD, Ley n.º
        13.709/2018).
      </p>
      <p className="legal-aviso-traducao">
        Esta es una traducción del texto original en portugués. Si hay alguna diferencia, vale la versión en portugués.
      </p>

      <h2>1. Quién cuida tus datos</h2>
      <p>
        La responsable de tus datos (el "controlador", en los términos de la ley) es {RESPONSAVEL}. Para cualquier tema
        de privacidad, escribe a <strong>{EMAIL_DE_CONTATO}</strong>.
      </p>

      <h2>2. Qué datos guardamos</h2>
      <h3>Los que tú nos das</h3>
      <ul>
        <li>
          <strong>Registro:</strong> nombre, correo, contraseña y los géneros de películas que eliges. La contraseña
          nunca se guarda como la escribiste: se transforma en un código que no se puede revertir (hash).
        </li>
        <li>
          <strong>Perfil:</strong> foto, banner, descripción, pronombres, ciudad y destacados. Todo es opcional.
        </li>
        <li>
          <strong>Actividad:</strong> tus favoritos, los matches que haces, los mensajes de las conversaciones, las
          sesiones que abres y lo que escribes en su chat.
        </li>
        <li>
          <strong>Seguridad:</strong> a quién bloqueaste y las denuncias que hiciste, con el motivo y los detalles que
          escribiste.
        </li>
      </ul>
      <h3>Los que se generan automáticamente</h3>
      <ul>
        <li>La fecha en que creaste la cuenta y en que aceptaste estos documentos.</li>
        <li>Un código de acceso que mantiene tu sesión iniciada, guardado en tu navegador (ver la Política de cookies).</li>
        <li>
          Registros técnicos del servidor, como dirección IP y páginas visitadas, usados solo para corregir errores y
          proteger el sitio.
        </li>
      </ul>
      <p>
        Contracena <strong>no</strong> pide documentos, teléfono, dirección ni datos de pago, y no usa herramientas de
        publicidad ni de rastreo.
      </p>

      <h2>3. Para qué los usamos</h2>
      <ul>
        <li>Crear y mantener tu cuenta y hacer que el sitio funcione.</li>
        <li>Calcular tu sintonía con otras personas a partir de los favoritos y géneros.</li>
        <li>Entregar mensajes, matches y sesiones de ver juntos.</li>
        <li>Proteger a la comunidad: revisar denuncias, aplicar bloqueos y evitar abusos.</li>
      </ul>
      <p>
        Usamos estos datos porque son necesarios para darte el servicio que pediste al crear la cuenta, y para mantener
        el sitio seguro, que es un interés legítimo de todos los que usan Contracena.
      </p>

      <h2>4. Quién puede ver qué</h2>
      <ul>
        <li>
          <strong>Las personas con sesión iniciada</strong> pueden ver tu perfil: nombre, foto, banner, descripción,
          pronombres, ciudad, destacados, géneros y cuántos favoritos tienes.
        </li>
        <li>
          <strong>Tu correo nunca se muestra</strong> a otras personas.
        </li>
        <li>
          <strong>Los mensajes</strong> solo los ven quienes están en la conversación. El chat de una sesión lo ve quien
          entre en ella, es decir, tú y tus matches.
        </li>
        <li>
          <strong>A quien bloqueas</strong> deja de ver tu perfil, tus conversaciones y tus sesiones.
        </li>
      </ul>
      <p>
        Por razones técnicas y de seguridad, quien administra Contracena tiene acceso a la base de datos. Solo se
        consulta cuando es necesario, por ejemplo, para revisar una denuncia. <strong>No vendemos ni alquilamos tus
        datos a nadie.</strong>
      </p>

      <h2>5. Servicios de otras empresas</h2>
      <p>Para mostrar algunos contenidos, tu navegador se conecta directamente a estos servicios:</p>
      <ul>
        <li>
          <strong>TMDB:</strong> pósteres e imágenes de películas y series.
        </li>
        <li>
          <strong>YouTube (Google):</strong> tráileres, miniaturas y videos de las sesiones. Usamos el modo de privacidad
          mejorada de YouTube, que evita cookies hasta que le das play.
        </li>
        <li>
          <strong>Google Drive:</strong> solo cuando una sesión usa un video de Drive.
        </li>
        <li>
          <strong>Google Fonts:</strong> las fuentes del sitio.
        </li>
      </ul>
      <p>
        Estos servicios reciben información técnica, como tu dirección IP, y siguen sus propias políticas de privacidad.
        Contracena no les envía tus datos de registro.
      </p>
      <p>
        <strong>Dónde se guardan los datos:</strong> el servidor y la base de datos de Contracena están en Railway, una
        empresa de hosting, en servidores de Estados Unidos. Por eso, tus datos se transfieren fuera de Brasil, algo que
        la LGPD permite cuando es necesario para darte el servicio que pediste.
      </p>

      <h2>6. Por cuánto tiempo los guardamos</h2>
      <p>
        Tus datos se guardan mientras exista tu cuenta. Cuando eliminas la cuenta, borramos tu perfil, fotos, favoritos,
        matches, mensajes y sesiones. Las denuncias que hiciste siguen guardadas, <strong>sin relación contigo</strong>,
        porque ayudan a proteger a otras personas.
      </p>

      <h2>7. Cómo los protegemos</h2>
      <ul>
        <li>Contraseñas guardadas solo como hash, con un método hecho para dificultar ataques.</li>
        <li>Códigos de acceso aleatorios y difíciles de adivinar.</li>
        <li>Fotos verificadas antes de guardarse, para impedir archivos disfrazados.</li>
        <li>Conexión cifrada (HTTPS).</li>
      </ul>
      <p>
        Ningún sistema es 100% invulnerable. Si ocurre un incidente de seguridad que pueda afectarte, se te avisará, y
        también a la Autoridad Nacional de Protección de Datos de Brasil (ANPD), como exige la ley.
      </p>

      <h2>8. Tus derechos</h2>
      <p>Según la LGPD, puedes en cualquier momento:</p>
      <ul>
        <li>
          <strong>Ver y descargar tus datos:</strong> en tu Perfil, en "Descargar mis datos".
        </li>
        <li>
          <strong>Corregir tus datos:</strong> en tu Perfil, en "Editar perfil".
        </li>
        <li>
          <strong>Borrar todo:</strong> en tu Perfil, en "Eliminar cuenta".
        </li>
        <li>
          <strong>Resolver dudas, pedir explicaciones o reclamar:</strong> escribiendo a {EMAIL_DE_CONTATO}. Si no quedas
          satisfecha(o), también puedes acudir a la ANPD.
        </li>
      </ul>

      <h2>9. Edad mínima</h2>
      <p>
        Contracena es solo para mayores de 18 años. No recopilamos a propósito datos de niños ni adolescentes. Si
        encontramos una cuenta así, será eliminada.
      </p>

      <h2>10. Cambios en esta política</h2>
      <p>
        Si esta política cambia, la fecha al inicio se actualizará. Los cambios importantes se avisarán dentro del sitio.
      </p>
    </>
  )
}

export default Privacidade
