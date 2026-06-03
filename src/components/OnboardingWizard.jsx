import { useState } from 'react';
import { Icon } from '../lib/icons.jsx';
import { PERSONAS, personaLabel } from '../lib/personas.js';
import { INDIAN_STATES } from '../lib/states.js';
import { createBusiness } from '../hooks/useBusiness.js';
import { createAccount } from '../hooks/useAccounts.js';
import { seedPersonaCategories } from '../db/seed.js';
import { sanitizeText } from '../lib/sanitize.js';
import { useToast } from './Toast.jsx';

/**
 * Four-step onboarding wizard. Shown when no business row exists.
 *
 * Steps:
 *   1. Business name + persona
 *   2. State + GST registered? (Yes / No / Later)
 *   3. (only when GST=Yes) GSTIN
 *   4. Confirm & create
 *
 * After completion: creates the business row, seeds persona starter categories,
 * fires a welcome toast.
 */
export default function OnboardingWizard({ onDone }) {
  const { toast } = useToast();
  const [step, setStep] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  const [name, setName] = useState('');
  const [persona, setPersona] = useState('freelancer');
  const [stateCode, setStateCode] = useState('');
  const [gstChoice, setGstChoice] = useState('later'); // 'yes' | 'no' | 'later'
  const [gstin, setGstin] = useState('');

  const stepHasGstinPage = gstChoice === 'yes';
  const totalSteps = stepHasGstinPage ? 4 : 3;
  const lastStep = totalSteps - 1;

  function canAdvance() {
    if (step === 0) return sanitizeText(name).length > 0;
    if (step === 1) return stateCode !== '';
    if (step === 2 && stepHasGstinPage) {
      // Loose check — Indian GSTIN is 15 chars. Don't fail hard on case/spaces.
      return gstin.trim().length === 15;
    }
    return true;
  }

  async function complete() {
    setSubmitting(true);
    try {
      const businessId = await createBusiness({
        name: sanitizeText(name) || 'My Business',
        persona,
        stateCode,
        gstEnabled: gstChoice === 'yes',
        gstin: gstChoice === 'yes' ? gstin.trim().toUpperCase() : null,
        multiAccountEnabled: false,
      });
      await createAccount(businessId, { name: 'Primary', kind: 'bank', openingBalance: 0 });
      await seedPersonaCategories(persona);
      toast({
        type: 'success',
        title: `Welcome aboard, ${sanitizeText(name)}!`,
        description: `Your ${personaLabel(persona).toLowerCase()} ledger is ready.`,
      });
      onDone?.();
    } catch (err) {
      toast({ type: 'error', title: 'Setup failed', description: String(err) });
      setSubmitting(false);
    }
  }

  function next() {
    if (step >= lastStep) { complete(); return; }
    if (!stepHasGstinPage && step === 1) { setStep(3); return; }
    setStep((s) => s + 1);
  }
  function back() {
    if (!stepHasGstinPage && step === 3) { setStep(1); return; }
    setStep((s) => Math.max(0, s - 1));
  }

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Onboarding">
      <div className="wizard" onClick={(e) => e.stopPropagation()}>
        <div className="wizard-head">
          <div className="card-title-icon"><Icon name="wallet" size={16} /></div>
          <div>
            <div className="wizard-title">Set up your business</div>
            <div className="wizard-sub">A 30-second setup — you can change everything later in Settings.</div>
          </div>
        </div>

        <div className="wizard-steps">
          {Array.from({ length: totalSteps }).map((_, i) => (
            <span key={i} className={`wizard-dot ${i === step ? 'active' : ''} ${i < step ? 'done' : ''}`} />
          ))}
        </div>

        <div className="wizard-body">
          {step === 0 && (
            <div style={{ display: 'grid', gap: 14 }}>
              <div>
                <label className="field-label">Business name</label>
                <input
                  className="input"
                  autoFocus
                  placeholder="e.g. Studio Aswal"
                  value={name}
                  maxLength={60}
                  onChange={(e) => setName(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter' && canAdvance()) next(); }}
                />
              </div>
              <div>
                <label className="field-label">What kind of business is it?</label>
                <div className="persona-grid">
                  {PERSONAS.map((p) => (
                    <button
                      key={p.key}
                      type="button"
                      className={`persona-card ${persona === p.key ? 'active' : ''}`}
                      onClick={() => setPersona(p.key)}
                    >
                      <span className="persona-ico"><Icon name={p.icon} size={16} /></span>
                      <div>
                        <div className="persona-label">{p.label}</div>
                        <div className="persona-blurb">{p.blurb}</div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {step === 1 && (
            <div style={{ display: 'grid', gap: 14 }}>
              <div>
                <label className="field-label">State</label>
                <select
                  className="input"
                  value={stateCode}
                  onChange={(e) => setStateCode(e.target.value)}
                  autoFocus
                >
                  <option value="">Select your state…</option>
                  {INDIAN_STATES.map((s) => (
                    <option key={s.code} value={s.code}>{s.name}</option>
                  ))}
                </select>
                <div className="hint">Used for intra- vs inter-state GST classification.</div>
              </div>
              <div>
                <label className="field-label">Are you GST registered?</label>
                <div className="gst-choice">
                  {[
                    { v: 'yes',   label: 'Yes — I have a GSTIN' },
                    { v: 'no',    label: 'No — I don\'t need GST' },
                    { v: 'later', label: 'Decide later' },
                  ].map((opt) => (
                    <button
                      key={opt.v}
                      type="button"
                      className={`gst-opt ${gstChoice === opt.v ? 'active' : ''}`}
                      onClick={() => setGstChoice(opt.v)}
                    >
                      <span className="gst-radio" />
                      {opt.label}
                    </button>
                  ))}
                </div>
                <div className="hint">
                  GST fields stay hidden if you skip this — turn them on anytime in Settings.
                </div>
              </div>
            </div>
          )}

          {step === 2 && stepHasGstinPage && (
            <div style={{ display: 'grid', gap: 14 }}>
              <div>
                <label className="field-label">GSTIN</label>
                <input
                  className="input"
                  autoFocus
                  placeholder="e.g. 29ABCDE1234F1Z5"
                  value={gstin}
                  maxLength={15}
                  style={{ letterSpacing: '0.04em', textTransform: 'uppercase' }}
                  onChange={(e) => setGstin(e.target.value.toUpperCase())}
                  onKeyDown={(e) => { if (e.key === 'Enter' && canAdvance()) next(); }}
                />
                <div className="hint">15-character identifier on your GST certificate.</div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="wizard-summary">
              <SummaryRow label="Business" value={sanitizeText(name) || '—'} />
              <SummaryRow label="Type" value={personaLabel(persona)} />
              <SummaryRow
                label="State"
                value={INDIAN_STATES.find((s) => s.code === stateCode)?.name || '—'}
              />
              <SummaryRow
                label="GST"
                value={gstChoice === 'yes' ? `Registered · ${gstin}` : gstChoice === 'no' ? 'Not registered' : 'To be decided'}
              />
              <div className="hint" style={{ marginTop: 8 }}>
                We'll seed starter categories tuned for a {personaLabel(persona).toLowerCase()}.
              </div>
            </div>
          )}
        </div>

        <div className="wizard-foot">
          <button
            type="button"
            className="btn btn-ghost"
            onClick={back}
            disabled={step === 0 || submitting}
            style={step === 0 || submitting ? { opacity: 0.4, cursor: 'not-allowed' } : undefined}
          >
            Back
          </button>
          <div style={{ flex: 1 }} />
          <button
            type="button"
            className="btn btn-primary"
            onClick={next}
            disabled={!canAdvance() || submitting}
            style={!canAdvance() || submitting ? { opacity: 0.55, cursor: 'not-allowed' } : undefined}
          >
            {step === lastStep ? (submitting ? 'Setting up…' : 'Finish setup') : 'Continue'}
          </button>
        </div>
      </div>
    </div>
  );
}

function SummaryRow({ label, value }) {
  return (
    <div className="summary-row">
      <span className="summary-label">{label}</span>
      <span className="summary-value">{value}</span>
    </div>
  );
}
