import { useState } from 'react';
import { Icon } from '../lib/icons.jsx';
import { sanitizeText } from '../lib/sanitize.js';

/**
 * Chip-style tag input.
 *
 * Props:
 *   value     — string[]
 *   onChange  — (next: string[]) => void
 *   suggestions — optional string[] shown as quick-add chips below the input
 */
export default function TagInput({ value = [], onChange, suggestions = [], placeholder = 'Add a tag…' }) {
  const [draft, setDraft] = useState('');

  function commit(raw) {
    const clean = sanitizeText(raw).replace(/^#+/, '').trim();
    if (!clean) return;
    if (value.some((t) => t.toLowerCase() === clean.toLowerCase())) return;
    onChange([...value, clean]);
    setDraft('');
  }

  function remove(tag) {
    onChange(value.filter((t) => t !== tag));
  }

  function onKey(e) {
    if (e.key === 'Enter' || e.key === ',' || (e.key === 'Tab' && draft.trim())) {
      e.preventDefault();
      commit(draft);
    } else if (e.key === 'Backspace' && !draft && value.length) {
      onChange(value.slice(0, -1));
    }
  }

  const unusedSuggestions = suggestions.filter(
    (s) => !value.some((v) => v.toLowerCase() === s.toLowerCase()),
  );

  return (
    <div>
      <div className="tag-input">
        {value.map((t) => (
          <span key={t} className="tag-chip">
            #{t}
            <button type="button" aria-label={`Remove ${t}`} onClick={() => remove(t)}>
              <Icon name="x" size={10} strokeWidth={2.6} />
            </button>
          </span>
        ))}
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={onKey}
          onBlur={() => commit(draft)}
          placeholder={value.length ? '' : placeholder}
        />
      </div>
      {unusedSuggestions.length > 0 && (
        <div className="tag-suggestions">
          {unusedSuggestions.slice(0, 8).map((s) => (
            <button type="button" key={s} className="tag-suggest" onClick={() => commit(s)}>
              + #{s}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
