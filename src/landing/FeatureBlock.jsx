import { Icon } from '../lib/icons.jsx';

/**
 * Reusable feature section — image on one side, prose + bullets on the other.
 * Pass `side="right"` to flip the image to the right column (alternating
 * blocks on the home page makes the page rhythm feel intentional).
 *
 * Image is rendered via <img> with a graceful fallback to a styled placeholder
 * card when the file is missing — useful before Batch 4 ships real screenshots.
 */
export default function FeatureBlock({
  eyebrow,
  title,
  blurb,
  bullets,
  image,
  imageAlt,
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
            <div className="lfeat-screenshot-fallback">
              <Icon name="dashboard" size={36} strokeWidth={1.4} />
              <span>{imageAlt || 'Screenshot'}</span>
            </div>
            {image && (
              <img
                src={image}
                alt={imageAlt || ''}
                loading="lazy"
                onError={(e) => { e.currentTarget.style.display = 'none'; }}
              />
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
