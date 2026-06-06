import { Icon } from '../lib/icons.jsx';

/**
 * Reusable feature section — visual on one side, prose + bullets on the other.
 * Pass `side="right"` to flip the visual to the right column.
 *
 * Visual content is provided via the `mockup` prop (a React node — typically
 * one of the components in landing/mockups/Mockups.jsx). Live mockups give
 * us a feature image that always matches the app's design tokens and stays
 * crisp at any viewport — no PNG asset pipeline required.
 */
export default function FeatureBlock({
  eyebrow,
  title,
  blurb,
  bullets,
  mockup,
  side = 'left',
  id,
}) {
  return (
    <section className={`lfeat lfeat--${side}`} id={id}>
      <div className="lfeat-inner">
        <div className="lfeat-text">
          {eyebrow && <span className="lfeat-eyebrow">{eyebrow}</span>}
          <h2 className="lfeat-title">{title}</h2>
          {blurb && <p className="lfeat-blurb">{blurb}</p>}
          <ul className="lfeat-bullets">
            {bullets.map((b) => (
              <li key={b.title}>
                <span className="lfeat-bullet-ico">
                  <Icon name={b.icon || 'check'} size={14} strokeWidth={2.4} />
                </span>
                <div>
                  <strong>{b.title}</strong>
                  {b.body && <span> — {b.body}</span>}
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="lfeat-visual">
          <div className="lfeat-screenshot">
            {mockup}
          </div>
        </div>
      </div>
    </section>
  );
}
