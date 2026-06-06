import { Icon } from '../lib/icons.jsx';

const PORTFOLIO_URL = 'https://pratyush-software-portfolio.vercel.app/';

export default function PortfolioCTA() {
  return (
    <section className="lportfolio">
      <div className="lportfolio-inner">
        <div className="lportfolio-card">
          <div className="lportfolio-avatar" aria-hidden="true">PA</div>
          <div className="lportfolio-text">
            <span className="lfeat-eyebrow">I built this</span>
            <h2 className="lportfolio-title">
              Want something like this for your business?
            </h2>
            <p className="lportfolio-blurb">
              I&rsquo;m Pratyush — a full-stack engineer who designs and ships software end-to-end.
              This entire app (schema, UI, PWA, GST math, charts) is my work. If you want a
              custom internal tool, a marketing site, or a SaaS MVP built right, let&rsquo;s talk.
            </p>
          </div>
          <a
            href={PORTFOLIO_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="lportfolio-btn"
          >
            See my portfolio
            <Icon name="arrow" size={14} strokeWidth={2.4} />
          </a>
        </div>
      </div>
    </section>
  );
}
