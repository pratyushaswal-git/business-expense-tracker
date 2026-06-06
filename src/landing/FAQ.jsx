import { Icon } from '../lib/icons.jsx';

const QUESTIONS = [
  {
    q: 'Is my data really private?',
    a: (
      <>
        Yes. Every transaction lives in your browser’s IndexedDB — there’s no
        cloud, no server, and no account to sign up for. The app itself never
        makes a network call after the first page load. The only data we
        receive over the network is whatever you type into the demo-request
        form on this site.
      </>
    ),
  },
  {
    q: 'Do I have to use GST?',
    a: (
      <>
        No. GST is opt-in per business. Pick “No” or “Decide later” during
        onboarding and you’ll never see a GST field. You can flip it on later
        in Settings → Business without losing any data.
      </>
    ),
  },
  {
    q: 'Does it work offline?',
    a: (
      <>
        Yes — it’s a Progressive Web App. Add it to your home screen on phone
        or desktop and it loads instantly even in airplane mode. All reads and
        writes hit local IndexedDB, so there’s no spinner waiting on a server.
      </>
    ),
  },
  {
    q: 'Can I export my data?',
    a: (
      <>
        Yes. <strong>Settings → Reports → Export CSV</strong> gives you a section-style
        file with Income, Expense and Summary rows. Choose monthly, quarterly
        or yearly granularity. Hand it to your CA, drop it into Excel, or feed
        it to your favourite accounting workflow.
      </>
    ),
  },
  {
    q: 'What about multiple businesses?',
    a: (
      <>
        Today: one business per browser profile. Use a separate Chrome
        profile or Firefox container for each. Multi-business switching is on
        the roadmap — the data model already supports it.
      </>
    ),
  },
  {
    q: 'Is it free?',
    a: (
      <>
        Yes, for personal and SMB use. The source is on GitHub. If you want me
        to customise it for your business, or build something similar from
        scratch, scroll to the bottom of this page for a contact link.
      </>
    ),
  },
];

export default function FAQ() {
  return (
    <section className="lfaq" id="faq">
      <div className="lfaq-inner">
        <div className="lfaq-header">
          <span className="lfeat-eyebrow">FAQ</span>
          <h2 className="lfaq-title">Things people ask before they try it</h2>
        </div>
        <div className="lfaq-list">
          {QUESTIONS.map((it) => (
            <details className="lfaq-item" key={it.q}>
              <summary>
                <span>{it.q}</span>
                <span className="lfaq-chev">
                  <Icon name="chevronDown" size={14} strokeWidth={2.4} />
                </span>
              </summary>
              <div className="lfaq-answer">{it.a}</div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
