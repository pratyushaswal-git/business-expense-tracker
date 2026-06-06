import { Link } from 'react-router-dom';
import { Icon } from '../../lib/icons.jsx';

/**
 * Contact page. Real form + Resend backend lands in Batch 3 — for now this
 * page is a clean placeholder so the nav links don't render a broken stub.
 */
export default function Contact() {
  return (
    <article className="llegal">
      <div className="llegal-inner">
        <span className="lfeat-eyebrow">Contact</span>
        <h1 className="llegal-title">Get in touch</h1>
        <p className="llegal-lede">
          Want a walkthrough of the app, or to talk about a custom build? Drop me a line.
          I&rsquo;ll usually reply within a business day or two.
        </p>

        <div className="lcontact-placeholder">
          <Icon name="info" size={18} strokeWidth={2.2} />
          <div>
            <strong>Direct email for now</strong>
            <p>
              <a href="mailto:pratyush.aswal@gmail.com">pratyush.aswal@gmail.com</a> — use
              subject line <code>[Expense Manager]</code> if it&rsquo;s about this app, so it
              lands in the right pile.
            </p>
            <p style={{ marginTop: 8 }}>
              The in-page contact form ships in the next update. Until then, you can also{' '}
              <Link to="/app/">try the app directly</Link>.
            </p>
          </div>
        </div>
      </div>
    </article>
  );
}
