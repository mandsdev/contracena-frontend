import { EMAIL_DE_CONTATO, RESPONSAVEL } from '../config.ts'

function Termos() {
  return (
    <>
      <p className="legal-intro">
        Qué bueno tenerte por aquí. Estos términos explican las reglas de Contracena: qué puedes esperar de nosotros y
        qué esperamos de ti. Al crear una cuenta, los aceptas.
      </p>
      <p className="legal-aviso-traducao">
        Esta es una traducción del texto original en portugués. Si hay alguna diferencia, vale la versión en portugués.
      </p>

      <h2>1. Qué es Contracena</h2>
      <p>
        Contracena es un sitio para descubrir películas y series, armar tu lista de favoritos y conocer personas con un
        gusto parecido al tuyo. Puedes hacer match, conversar y ver videos juntos en tiempo real. Contracena está a cargo
        de {RESPONSAVEL}.
      </p>

      <h2>2. Quién puede usarlo</h2>
      <p>
        Necesitas tener <strong>18 años o más</strong> para crear una cuenta. Como el sitio conecta a personas que no se
        conocen, esta regla existe para proteger a niños y adolescentes. Si descubrimos que una cuenta es de alguien
        menor, será eliminada.
      </p>

      <h2>3. Tu cuenta</h2>
      <ul>
        <li>Usa tu nombre real o un apodo, pero no te hagas pasar por otra persona.</li>
        <li>Guarda tu contraseña solo para ti. Todo lo que pasa en tu cuenta es tu responsabilidad.</li>
        <li>Puedes eliminar tu cuenta cuando quieras, desde la página de tu Perfil.</li>
      </ul>

      <h2>4. Cómo comportarse</h2>
      <p>Contracena solo funciona si todos se sienten cómodos. Por eso, no está permitido:</p>
      <ul>
        <li>acosar, amenazar, humillar o discriminar a cualquier persona;</li>
        <li>enviar contenido sexual, violento u ofensivo, o pedir ese tipo de contenido;</li>
        <li>enviar spam, estafas, publicidad o enlaces sospechosos;</li>
        <li>crear perfiles falsos o usar la foto de otra persona sin permiso;</li>
        <li>intentar invadir, sobrecargar o interrumpir el funcionamiento del sitio.</li>
      </ul>
      <p>
        Si alguien te molesta, usa <strong>Bloquear</strong> o <strong>Denunciar</strong> en la conversación. Las
        denuncias se revisan y las cuentas que no respeten estos términos pueden ser suspendidas o eliminadas.
      </p>

      <h2>5. Ver juntos</h2>
      <p>
        En las sesiones puedes ver videos de YouTube y de Google Drive con tus matches. Usa solo videos que tengan
        derecho a ver y compartir, como videos públicos de YouTube o archivos que sean tuyos.{' '}
        <strong>No está permitido compartir películas, series ni ningún contenido pirata.</strong> Los videos de YouTube
        también siguen las reglas del propio YouTube.
      </p>

      <h2>6. Lo que publicas</h2>
      <p>
        Tu foto, banner, descripción, mensajes y todo lo demás que pones en Contracena siguen siendo tuyos. Solo
        autorizas al sitio a guardar y mostrar ese contenido a las personas correctas, como se describe en nuestra
        Política de privacidad. No publiques nada que no sea tuyo o que no tengas permiso para usar.
      </p>

      <h2>7. Información de películas y series</h2>
      <p>
        Los datos, pósteres y tráileres de películas y series vienen de TMDB (The Movie Database), y la información de
        dónde verlas viene de JustWatch. Ese contenido pertenece a sus dueños. Contracena usa la API de TMDB, pero no
        está respaldado ni certificado por TMDB.
      </p>

      <h2>8. Límites del servicio</h2>
      <p>
        Nos esforzamos para que Contracena funcione bien, pero puede quedar fuera de línea, tener errores o cambiar con
        el tiempo. Las recomendaciones y la sintonía entre personas son estimaciones hechas a partir de los favoritos, no
        garantías. Contracena no se hace responsable de lo que las personas dicen o hacen en las conversaciones ni en
        encuentros fuera del sitio. Ten cuidado al compartir información personal con alguien que acabas de conocer.
      </p>

      <h2>9. Cambios en estos términos</h2>
      <p>
        Si estos términos cambian, la fecha al inicio de la página se actualizará. Si el cambio es importante, avisaremos
        dentro del sitio.
      </p>

      <h2>10. Ley y contacto</h2>
      <p>
        Estos términos se rigen por las leyes de Brasil. ¿Dudas, sugerencias o problemas? Escribe a{' '}
        <strong>{EMAIL_DE_CONTATO}</strong>.
      </p>
    </>
  )
}

export default Termos
