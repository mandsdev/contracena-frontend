import { EMAIL_DE_CONTATO, RESPONSAVEL } from '../config.ts'

function Privacidade() {
  return (
    <>
      <p className="legal-intro">
        Your privacy matters. Here is, plainly, what data Contracena keeps, what for, who can see it and how you control
        all of it. This policy follows Brazil's General Data Protection Law (LGPD, Law No. 13,709/2018).
      </p>
      <p className="legal-aviso-traducao">
        This is a translation of the original Portuguese text. If there is any difference, the Portuguese version
        prevails.
      </p>

      <h2>1. Who takes care of your data</h2>
      <p>
        The person responsible for your data (the "controller", in the law's terms) is {RESPONSAVEL}. For anything about
        privacy, write to <strong>{EMAIL_DE_CONTATO}</strong>.
      </p>

      <h2>2. What data we keep</h2>
      <h3>What you give us</h3>
      <ul>
        <li>
          <strong>Sign-up:</strong> name, email, password and the movie genres you choose. Your password is never stored
          as you typed it: it is turned into a code that can't be reversed (a hash).
        </li>
        <li>
          <strong>Profile:</strong> photo, banner, description, pronouns, city and highlights. All of it is optional.
        </li>
        <li>
          <strong>Activity:</strong> your favorites, the matches you make, chat messages, the sessions you open and what
          you write in their chat.
        </li>
        <li>
          <strong>Safety:</strong> who you blocked and the reports you made, with the reason and details you wrote.
        </li>
      </ul>
      <h3>What is generated automatically</h3>
      <ul>
        <li>The date you created your account and accepted these documents.</li>
        <li>An access code that keeps you signed in, stored in your browser (see the Cookie Policy).</li>
        <li>Technical server logs, such as IP address and pages visited, used only to fix errors and protect the site.</li>
      </ul>
      <p>
        Contracena does <strong>not</strong> ask for ID documents, phone number, address or payment details, and does not
        use advertising or tracking tools.
      </p>

      <h2>3. What we use it for</h2>
      <ul>
        <li>Creating and keeping your account and making the site work.</li>
        <li>Calculating how in sync you are with other people based on favorites and genres.</li>
        <li>Delivering messages, matches and watch-together sessions.</li>
        <li>Protecting the community: reviewing reports, applying blocks and preventing abuse.</li>
      </ul>
      <p>
        We use this data because it is needed to provide the service you asked for when you created your account, and to
        keep the site safe, which is a legitimate interest of everyone who uses Contracena.
      </p>

      <h2>4. Who can see what</h2>
      <ul>
        <li>
          <strong>Signed-in people</strong> can see your profile: name, photo, banner, description, pronouns, city,
          highlights, genres and how many favorites you have.
        </li>
        <li>
          <strong>Your email is never shown</strong> to other people.
        </li>
        <li>
          <strong>Messages</strong> only show up for the people in the chat. A session's chat shows up for whoever joins
          it, meaning you and your matches.
        </li>
        <li>
          <strong>People you block</strong> stop seeing your profile, your chats and your sessions.
        </li>
      </ul>
      <p>
        For technical and safety reasons, whoever runs Contracena has access to the database. It is only checked when
        needed, for example, to review a report. <strong>We don't sell or rent your data to anyone.</strong>
      </p>

      <h2>5. Services from other companies</h2>
      <p>To show some content, your browser connects directly to these services:</p>
      <ul>
        <li>
          <strong>TMDB:</strong> movie and series posters and images.
        </li>
        <li>
          <strong>YouTube (Google):</strong> trailers, thumbnails and session videos. We use YouTube's privacy-enhanced
          mode, which avoids cookies until you press play.
        </li>
        <li>
          <strong>Google Drive:</strong> only when a session uses a Drive video.
        </li>
        <li>
          <strong>Google Fonts:</strong> the site's fonts.
        </li>
      </ul>
      <p>
        These services receive technical information, such as your IP address, and follow their own privacy policies.
        Contracena does not send them your sign-up data.
      </p>
      <p>
        <strong>Where the data is stored:</strong> Contracena's server and database are hosted by Railway, a hosting
        company, on servers in the United States. This means your data is transferred outside Brazil, which the LGPD
        allows when it is needed to provide the service you asked for.
      </p>

      <h2>6. How long we keep it</h2>
      <p>
        Your data is kept while your account exists. When you delete your account, we erase your profile, photos,
        favorites, matches, messages and sessions. Reports you made remain stored, <strong>with no link to you</strong>,
        because they help protect other people.
      </p>

      <h2>7. How we protect it</h2>
      <ul>
        <li>Passwords stored only as a hash, using a method designed to make attacks harder.</li>
        <li>Random access codes that are hard to guess.</li>
        <li>Photos checked before being saved, to block disguised files.</li>
        <li>Encrypted connection (HTTPS).</li>
      </ul>
      <p>
        No system is 100% invulnerable. If a security incident that may affect you happens, you will be notified, and so
        will Brazil's National Data Protection Authority (ANPD), as the law requires.
      </p>

      <h2>8. Your rights</h2>
      <p>Under the LGPD, you can at any time:</p>
      <ul>
        <li>
          <strong>See and download your data:</strong> in your Profile, under "Download my data".
        </li>
        <li>
          <strong>Correct your data:</strong> in your Profile, under "Edit profile".
        </li>
        <li>
          <strong>Erase everything:</strong> in your Profile, under "Delete account".
        </li>
        <li>
          <strong>Ask questions, request explanations or complain:</strong> by writing to {EMAIL_DE_CONTATO}. If you are
          not satisfied, you can also contact the ANPD.
        </li>
      </ul>

      <h2>9. Minimum age</h2>
      <p>
        Contracena is only for people 18 and older. We don't knowingly collect data from children or teenagers. If we
        find an account like that, it will be deleted.
      </p>

      <h2>10. Changes to this policy</h2>
      <p>If this policy changes, the date at the top will be updated. Important changes will be announced on the site.</p>
    </>
  )
}

export default Privacidade
