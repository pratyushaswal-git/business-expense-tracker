import { useState } from 'react';
import { Icon } from '../lib/icons.jsx';

/**
 * Demo-request form. POSTs to /api/contact (Vercel Edge function which calls
 * Resend). Honeypot field `website` traps naive bots. Shows inline error
 * messages and a success state without leaving the page.
 *
 * Props:
 *   id     — optional anchor id (defaults to "demo")
 *   title, blurb — section heading copy
 *   compact — when true, used inside a card (no extra section padding wrapper)
 */
export default function ContactForm({ id = 'demo', title, blurb, compact = false }) {
  const [form, setForm] = useState({
    name: '', email: '', business: '', phone: '', message: '', website: '',
  });
  const [status, setStatus] = useState('idle'); // idle | sending | success | error
  const [error, setError] = useState('');

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function submit(e) {
    e.preventDefault();
    setError('');

    // Client-side guard rails — server validates again
    if (!form.name.trim()) { setError('Please enter your name.'); return; }
    if (!form.email.trim() || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.email.trim())) {
      setError('Please enter a valid email.');
      return;
    }

    setStatus('sending');
    try {
      const resp = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await resp.json().catch(() => ({}));
      if (!resp.ok || !data.ok) {
        setStatus('error');
        setError(data.error || 'Something went wrong. Please try again.');
        return;
      }
      setStatus('success');
    } catch {
      setStatus('error');
      setError('Could not reach the server. Check your connection and try again.');
    }
  }

  // Success state — replaces the whole form with a confirmation card
  if (status === 'success') {
    return (
      <SectionWrapper id={id} compact={compact}>
        {!compact && <SectionHeader title={title} blurb={blurb} />}
        <div className="lcform-success">
          <div className="lcform-success-ico">
            <Icon name="check" size={28} strokeWidth={2.6} />
          </div>
          <h3>Thanks, {form.name.split(' ')[0] || 'there'} — got it.</h3>
          <p>
            Your request landed in my inbox. I&rsquo;ll get back to{' '}
            <strong>{form.email}</strong> within a business day or two. If it&rsquo;s urgent,
            email <a href="mailto:pratyush.aswal@gmail.com">pratyush.aswal@gmail.com</a> directly.
          </p>
          <button
            type="button"
            className="lhero-cta lhero-cta--secondary"
            onClick={() => {
              setForm({ name: '', email: '', business: '', phone: '', message: '', website: '' });
              setStatus('idle');
              setError('');
            }}
          >
            Send another
            <Icon name="arrow" size={14} strokeWidth={2.4} />
          </button>
        </div>
      </SectionWrapper>
    );
  }

  return (
    <SectionWrapper id={id} compact={compact}>
      {!compact && <SectionHeader title={title} blurb={blurb} />}
      <form className="lcform" onSubmit={submit} noValidate>
        <div className="lcform-row">
          <div className="lcform-field">
            <label className="lcform-label" htmlFor="cf-name">Name <span aria-hidden="true">*</span></label>
            <input
              id="cf-name"
              type="text"
              className="lcform-input"
              value={form.name}
              maxLength={80}
              autoComplete="name"
              onChange={(e) => update('name', e.target.value)}
              required
            />
          </div>
          <div className="lcform-field">
            <label className="lcform-label" htmlFor="cf-email">Email <span aria-hidden="true">*</span></label>
            <input
              id="cf-email"
              type="email"
              className="lcform-input"
              value={form.email}
              maxLength={200}
              autoComplete="email"
              onChange={(e) => update('email', e.target.value)}
              required
            />
          </div>
        </div>

        <div className="lcform-row">
          <div className="lcform-field">
            <label className="lcform-label" htmlFor="cf-business">Business name <span className="lcform-opt">(optional)</span></label>
            <input
              id="cf-business"
              type="text"
              className="lcform-input"
              value={form.business}
              maxLength={80}
              autoComplete="organization"
              onChange={(e) => update('business', e.target.value)}
            />
          </div>
          <div className="lcform-field">
            <label className="lcform-label" htmlFor="cf-phone">Phone <span className="lcform-opt">(optional)</span></label>
            <input
              id="cf-phone"
              type="tel"
              className="lcform-input"
              value={form.phone}
              maxLength={40}
              autoComplete="tel"
              onChange={(e) => update('phone', e.target.value)}
            />
          </div>
        </div>

        <div className="lcform-field">
          <label className="lcform-label" htmlFor="cf-message">What would you like to see? <span className="lcform-opt">(optional)</span></label>
          <textarea
            id="cf-message"
            className="lcform-input lcform-textarea"
            value={form.message}
            maxLength={4000}
            rows={4}
            placeholder="A specific workflow, an integration question, a custom build — anything."
            onChange={(e) => update('message', e.target.value)}
          />
        </div>

        {/* Honeypot — kept off-screen for sighted users + flagged hidden for assistive tech */}
        <div className="lcform-hp" aria-hidden="true">
          <label htmlFor="cf-website">Website (leave blank)</label>
          <input
            id="cf-website"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={form.website}
            onChange={(e) => update('website', e.target.value)}
          />
        </div>

        {error && (
          <div className="lcform-error" role="alert">
            <Icon name="alert" size={14} strokeWidth={2.4} />
            <span>{error}</span>
          </div>
        )}

        <div className="lcform-actions">
          <button
            type="submit"
            className="lhero-cta lhero-cta--primary lcform-submit"
            disabled={status === 'sending'}
          >
            {status === 'sending' ? 'Sending…' : 'Book my demo'}
            {status !== 'sending' && <Icon name="arrow" size={14} strokeWidth={2.4} />}
          </button>
          <p className="lcform-fineprint">
            We&rsquo;ll only use your details to reply to this request. See{' '}
            <a href="/privacy">Privacy</a>.
          </p>
        </div>
      </form>
    </SectionWrapper>
  );
}

function SectionWrapper({ id, compact, children }) {
  if (compact) return <div className="lcform-card" id={id}>{children}</div>;
  return (
    <section className="ldemo" id={id}>
      <div className="ldemo-inner">{children}</div>
    </section>
  );
}

function SectionHeader({ title, blurb }) {
  return (
    <div className="lcform-header">
      <span className="lfeat-eyebrow">Book a demo</span>
      <h2 className="ldemo-title">{title || 'See it on your numbers'}</h2>
      {blurb && <p className="ldemo-blurb">{blurb}</p>}
    </div>
  );
}
