import { Link } from 'react-router-dom';

export default function Privacy() {
  return (
    <article className="llegal">
      <div className="llegal-inner">
        <span className="lfeat-eyebrow">Privacy Policy</span>
        <h1 className="llegal-title">Privacy Policy</h1>
        <p className="llegal-updated">Last updated: 4 June 2026</p>

        <p className="llegal-lede">
          Short version: the app doesn&rsquo;t send your transaction data anywhere. It lives
          in your browser. The only data we receive over the network is what you type into a
          demo-request form on this site.
        </p>

        <h2>1. What we collect</h2>
        <p>
          <strong>From the app (Business Expense Manager):</strong> nothing. The app runs
          entirely in your browser. Every transaction, category, account, party, recurring
          rule and budget you create is stored locally via IndexedDB. No requests leave your
          device after the initial page load.
        </p>
        <p>
          <strong>From this marketing site:</strong> if you submit the demo-request form, we
          receive your name, email, and whatever else you put in the form (optional business
          name, phone, message). That&rsquo;s it. We don&rsquo;t set tracking cookies, we don&rsquo;t
          run analytics, we don&rsquo;t embed any third-party scripts.
        </p>

        <h2>2. How long we keep it</h2>
        <p>
          <strong>App data:</strong> as long as your browser&rsquo;s storage holds it. Clearing
          browser data wipes it. We can&rsquo;t restore it because we never had a copy. You
          should export to CSV regularly if the data matters.
        </p>
        <p>
          <strong>Demo-request emails:</strong> kept in the maintainer&rsquo;s inbox so we can
          reply. Email{' '}
          <a href="mailto:pratyush.aswal@gmail.com">pratyush.aswal@gmail.com</a> any time to
          have your correspondence deleted.
        </p>

        <h2>3. Cookies &amp; tracking</h2>
        <p>
          We don&rsquo;t set authentication cookies (no accounts) or analytics cookies
          (no analytics). The app uses browser <code>localStorage</code> for a few preferences
          only — theme (light/dark), density (comfortable/compact), colour palette
          (default/colour-blind), and which first-run hints you&rsquo;ve dismissed. None of
          this leaves your device.
        </p>

        <h2>4. Third parties</h2>
        <p>
          The contact form posts to a small serverless function on Vercel which then calls
          <a href="https://resend.com" target="_blank" rel="noopener noreferrer"> Resend </a>
          to deliver the email. Resend sees the form contents in transit; their
          <a href="https://resend.com/legal/privacy-policy" target="_blank" rel="noopener noreferrer"> privacy
          policy</a> applies to that step.
        </p>

        <h2>5. Your rights</h2>
        <p>
          You can delete all app data by clearing your browser&rsquo;s site data for this
          domain. To delete any demo-request emails you&rsquo;ve sent, email the address
          above. Under the DPDP Act 2023 and equivalent regulations elsewhere, you have the
          right to access, correct and delete personal data; the simplest way to do all
          three for this app is to clear your browser storage.
        </p>

        <h2>6. Children</h2>
        <p>This product is not directed at children under 13.</p>

        <h2>7. Changes to this policy</h2>
        <p>
          We&rsquo;ll update this page if anything changes. The &ldquo;Last updated&rdquo;
          date at the top reflects the most recent change.
        </p>

        <h2>8. Contact</h2>
        <p>
          Questions about privacy?{' '}
          <a href="mailto:pratyush.aswal@gmail.com">pratyush.aswal@gmail.com</a> — or use
          the <Link to="/contact">contact form</Link>.
        </p>
      </div>
    </article>
  );
}
