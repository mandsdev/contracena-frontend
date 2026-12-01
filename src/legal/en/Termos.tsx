import { EMAIL_DE_CONTATO, RESPONSAVEL } from '../config.ts'

function Termos() {
  return (
    <>
      <p className="legal-intro">
        Glad to have you here. These terms explain the rules of Contracena: what you can expect from us and what we
        expect from you. By creating an account, you agree to them.
      </p>
      <p className="legal-aviso-traducao">
        This is a translation of the original Portuguese text. If there is any difference, the Portuguese version
        prevails.
      </p>

      <h2>1. What Contracena is</h2>
      <p>
        Contracena is a website to discover movies and series, build your list of favorites and meet people with a
        taste similar to yours. You can match, chat and watch videos together in real time. Contracena is run by{' '}
        {RESPONSAVEL}.
      </p>

      <h2>2. Who can use it</h2>
      <p>
        You must be <strong>18 or older</strong> to create an account. Since the site connects people who don't know
        each other, this rule exists to protect children and teenagers. If we find out an account belongs to someone
        younger, it will be deleted.
      </p>

      <h2>3. Your account</h2>
      <ul>
        <li>Use your real name or a nickname, but don't pretend to be someone else.</li>
        <li>Keep your password to yourself. Everything that happens in your account is your responsibility.</li>
        <li>You can delete your account whenever you want, from your Profile page.</li>
      </ul>

      <h2>4. How to behave</h2>
      <p>Contracena only works if everyone feels comfortable. That's why it is not allowed to:</p>
      <ul>
        <li>harass, threaten, humiliate or discriminate against anyone;</li>
        <li>send sexual, violent or offensive content, or ask for this kind of content;</li>
        <li>send spam, scams, ads or suspicious links;</li>
        <li>create fake profiles or use someone else's photo without permission;</li>
        <li>try to break into, overload or disrupt the site.</li>
      </ul>
      <p>
        If someone bothers you, use <strong>Block</strong> or <strong>Report</strong> in the chat. Reports are reviewed,
        and accounts that break these terms can be suspended or deleted.
      </p>

      <h2>5. Watch together</h2>
      <p>
        In sessions you can watch YouTube and Google Drive videos with your matches. Only use videos you have the right
        to watch and share, such as public YouTube videos or files that are yours.{' '}
        <strong>Sharing movies, series or any pirated content is not allowed.</strong> YouTube videos also follow
        YouTube's own rules.
      </p>

      <h2>6. What you post</h2>
      <p>
        Your photo, banner, description, messages and everything else you put on Contracena remain yours. You only
        allow the site to store and show this content to the right people, as described in our Privacy Policy. Don't
        post anything that isn't yours or that you don't have permission to use.
      </p>

      <h2>7. Movie and series information</h2>
      <p>
        Movie and series data, posters and trailers come from TMDB (The Movie Database), and information about where to
        watch comes from JustWatch. This content belongs to its owners. Contracena uses the TMDB API but is not endorsed
        or certified by TMDB.
      </p>

      <h2>8. Limits of the service</h2>
      <p>
        We work hard to keep Contracena running well, but it may go offline, have errors or change over time.
        Recommendations and how in sync people are are guesses based on favorites, not guarantees. Contracena is not
        responsible for what people say or do in chats or in meetings outside the site. Be careful when sharing personal
        information with someone you just met.
      </p>

      <h2>9. Changes to these terms</h2>
      <p>
        If these terms change, the date at the top of the page will be updated. If the change is important, we'll let
        you know on the site.
      </p>

      <h2>10. Law and contact</h2>
      <p>
        These terms follow the laws of Brazil. Questions, suggestions or problems? Write to{' '}
        <strong>{EMAIL_DE_CONTATO}</strong>.
      </p>
    </>
  )
}

export default Termos
