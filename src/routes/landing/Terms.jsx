import { Link } from 'react-router-dom';

export default function Terms() {
  return (
    <article className="llegal">
      <div className="llegal-inner">
        <span className="lfeat-eyebrow">Terms &amp; Conditions</span>
        <h1 className="llegal-title">Terms &amp; Conditions</h1>
        <p className="llegal-updated">Last updated: 4 June 2026</p>

        <p className="llegal-lede">
          Plain English: it&rsquo;s a free, open-source bookkeeping app. Use it carefully,
          back up your data, and don&rsquo;t use it as legal or tax advice. If something
          breaks we&rsquo;ll try to help, but we can&rsquo;t guarantee anything.
        </p>

        <h2>1. Acceptance of terms</h2>
        <p>
          By using Business Expense Manager (the &ldquo;app&rdquo;) or this website, you
          agree to be bound by these terms. If you don&rsquo;t agree, please don&rsquo;t use
          the app.
        </p>

        <h2>2. Licence</h2>
        <p>
          The app is open source. You may fork, modify and run it for any lawful purpose,
          subject to the licence terms in the source repository.
        </p>

        <h2>3. Your data, your responsibility</h2>
        <p>
          The app stores all data locally in your browser. We do not have a copy. We
          cannot recover data lost to a browser reset, profile deletion, device loss,
          quota exhaustion, or accidental clear-all. <strong>Export to CSV regularly</strong>
          {' '}via Settings &rarr; Reports &rarr; Export.
        </p>

        <h2>4. No warranty</h2>
        <p>
          The app is provided &ldquo;as is&rdquo; and &ldquo;as available&rdquo; without
          warranty of any kind, express or implied — including but not limited to
          merchantability, fitness for a particular purpose, or non-infringement.
        </p>

        <h2>5. Not professional advice</h2>
        <p>
          The app helps you keep books. It is <strong>not</strong> tax, legal, accounting
          or financial advice. GST classification (CGST/SGST/IGST), HSN/SAC selection, and
          GSTR filings are your responsibility. Consult a qualified Chartered Accountant
          before filing.
        </p>

        <h2>6. Acceptable use</h2>
        <p>
          Don&rsquo;t use the app to commit fraud, launder money, evade tax, or do anything
          illegal in your jurisdiction. We can&rsquo;t enforce this technically — the app
          runs entirely on your device — but it&rsquo;s a condition of these terms.
        </p>

        <h2>7. Limitation of liability</h2>
        <p>
          To the maximum extent permitted by law, the maintainer is not liable for any
          direct, indirect, incidental, special or consequential damages arising from your
          use of (or inability to use) the app, including data loss, lost profits, or
          business interruption.
        </p>

        <h2>8. Demo requests</h2>
        <p>
          Submitting a demo-request through this site creates no contractual obligation in
          either direction. We&rsquo;ll usually reply within a business day or two.
        </p>

        <h2>9. Changes to these terms</h2>
        <p>
          We may update these terms occasionally. The &ldquo;Last updated&rdquo; date at the
          top reflects the most recent change. Continued use of the app after a change
          constitutes acceptance of the new terms.
        </p>

        <h2>10. Governing law</h2>
        <p>
          These terms are governed by the laws of India. Any dispute will be resolved in
          the courts of India.
        </p>

        <h2>11. Contact</h2>
        <p>
          Questions about these terms?{' '}
          <a href="mailto:pratyush.aswal@gmail.com">pratyush.aswal@gmail.com</a> — or use
          the <Link to="/contact">contact form</Link>.
        </p>
      </div>
    </article>
  );
}
