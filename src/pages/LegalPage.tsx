interface LegalPageProps {
  onBackHome: () => void;
}

const CONTACT_EMAIL = ['muhrizaldhanidarmawan', 'gmail.com'].join('@');

export function LegalPage({ onBackHome }: LegalPageProps) {
  return (
    <main className="subpage-shell sub-legal" style={{ paddingTop: 'var(--nav-h, 84px)' }}>
      <div className="wrap">
        <div className="top">
          <button type="button" className="chip" onClick={onBackHome}>
            ← Back to the portfolio
          </button>
        </div>

        <p className="eye">Privacy &amp; credits</p>
        <h1>Your privacy, and who made what.</h1>
        <p className="lead">
          This site is a personal portfolio. It only measures visits if you say yes, and it
          doesn&apos;t collect anything else about you unless you choose to contact me.
        </p>

        <h2>Privacy notice</h2>
        <div className="box">
          <p>
            <b>In short:</b> no advertising, no tracking pixels and no third-party embeds. Visits
            are counted with Google Analytics only if you choose “Allow” on the banner; until then
            nothing is sent to Google and no cookies are set.
          </p>
        </div>

        <h3>Who is responsible</h3>
        <p>
          Muhamad Rizaldhani Darmawan, an independent freelancer. You can reach me at{' '}
          <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
        </p>

        <h3>What this site stores on your device</h3>
        <p>
          Two things, both in your browser&apos;s local storage: your light or dark mode choice (key{' '}
          <code>rishi-mode</code>) and your answer to the analytics question (key{' '}
          <code>rishi-analytics</code>). Neither is a cookie and neither leaves your device. You can
          clear them any time from your browser settings, which also brings the analytics question
          back.
        </p>

        <h3>Work shown on this site</h3>
        <p>
          The projects shown here were made by me, alone or as part of a team, for clients and
          employers. Client names, logos, products, screenshots and brand material belong to their
          respective owners and are shown only to describe my role in that work.
        </p>

        <h2>Credits &amp; licences</h2>
        <table>
          <thead>
            <tr>
              <th>Software or font</th>
              <th>Used for</th>
              <th>Licence</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>three.js r180 — © 2010–2025 three.js authors</td>
              <td>The 3D ability card</td>
              <td>MIT</td>
            </tr>
            <tr>
              <td>ThreeUI holo card component — © 2026 Meng To</td>
              <td>The ability card&apos;s renderer and frame art</td>
              <td>MIT (ThreeUI Community)</td>
            </tr>
            <tr>
              <td>Onest — © 2021 The Onest Project Authors</td>
              <td>The site&apos;s typeface</td>
              <td>SIL Open Font License 1.1</td>
            </tr>
            <tr>
              <td>EB Garamond — © 2017 The EB Garamond Project Authors</td>
              <td>Small captions on the ability card</td>
              <td>SIL Open Font License 1.1</td>
            </tr>
          </tbody>
        </table>

        <p className="small">
          Last updated 3 November 2026. © {new Date().getFullYear()} Muhamad Rizaldhani Darmawan.
        </p>
      </div>
    </main>
  );
}
