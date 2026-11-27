import { useState } from 'react';
import { useStore } from '../store';
import { useToast } from './Toast';
import BodyMap from './BodyMap';
import Dropzone from './Dropzone';
import { BUDGET_TIERS, STYLE_TAGS, WEEKDAYS } from '../data/seed';
import { Check, EMAIL_RE, Field, IG_RE, Pill, money, normIg } from './ui';
import { Ink } from './Logo';

const STEPS = ['Concept & Style', 'Placement & Size', 'References', 'Budget & Contact'];
const EMPTY = { concept: '', styles: [], placement: '', size: 4, unit: 'in', images: [], budget: 450, days: [], name: '', instagram: '', email: '', adult: false };

export default function CustomWizard() {
  const { submitRequest } = useStore();
  const toast = useToast();
  const [step, setStep] = useState(0);
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [done, setDone] = useState(null);
  const set = (k, v) => { setForm((f) => ({ ...f, [k]: v })); setErrors((e) => ({ ...e, [k]: undefined })); };
  const toggleIn = (k, v) => set(k, form[k].includes(v) ? form[k].filter((x) => x !== v) : [...form[k], v]);

  const validate = () => {
    const e = {};
    if (step === 0) {
      if (form.concept.trim().length < 20) e.concept = `Tell Vera a little more (${20 - form.concept.trim().length} more characters).`;
      if (!form.styles.length) e.styles = 'Pick at least one style.';
    }
    if (step === 1 && !form.placement) e.placement = 'Tap a body area to choose placement.';
    if (step === 3) {
      if (form.name.trim().length < 2) e.name = 'Enter your name.';
      if (!form.days.length) e.days = 'Pick at least one day.';
      if (!IG_RE.test(normIg(form.instagram))) e.instagram = 'Enter a valid Instagram handle.';
      if (!EMAIL_RE.test(form.email.trim())) e.email = 'Enter a valid email address.';
      if (!form.adult) e.adult = 'You must be 18 or older.';
    }
    setErrors(e);
    const k = Object.keys(e);
    if (k.length) toast(e[k[0]], 'error');
    return !k.length;
  };

  const next = () => {
    if (!validate()) return;
    if (step < 3) { setStep(step + 1); return; }
    const req = submitRequest({ ...form, name: form.name.trim(), email: form.email.trim(), instagram: normIg(form.instagram), concept: form.concept.trim() });
    setDone(req);
    toast('Request sent! Expect a reply within 5 days.');
  };

  const reset = () => { setForm(EMPTY); setStep(0); setDone(null); setErrors({}); };
  const sizeMax = form.unit === 'in' ? 14 : 36;
  const switchUnit = (u) => {
    if (u === form.unit) return;
    set('unit', u);
    set('size', u === 'cm' ? Math.round(form.size * 2.54) : Math.max(1, Math.round(form.size / 2.54)));
  };

  return (
    <section id="custom" className="section">
      <div className="section-head">
        <span className="eyebrow mono" data-reveal>04 — Custom Request</span>
        <h2 data-reveal>Something <Ink variant={1}>only yours</Ink></h2>
        <p className="muted">Four short steps. Vera gets everything she needs, you skip the back-and-forth DMs.</p>
      </div>

      <div className="wizard" data-reveal>
        {done ? (
          <div className="wizard-done">
            <div className="receipt-check" aria-hidden="true">✓</div>
            <h3>Request {done.ref} received</h3>
            <p className="muted">Vera reviews custom requests every Monday. If it’s a fit, you’ll get a quote and a deposit link at {done.email}.</p>
            <button className="btn btn-ghost" onClick={reset}>Send another request</button>
          </div>
        ) : (
          <>
            <div className="progress" aria-label={`Step ${step + 1} of 4`}>
              <div className="progress-bar" style={{ width: `${((step + 1) / 4) * 100}%` }} />
            </div>
            <ol className="wizard-steps">
              {STEPS.map((s, i) => (
                <li key={s} className={`${i === step ? 'is-active' : ''} ${i < step ? 'is-done' : ''}`}>
                  <button type="button" disabled={i > step} onClick={() => setStep(i)}>
                    <span className="mono">{i < step ? '✓' : String(i + 1).padStart(2, '0')}</span><span className="ws-label">{s}</span>
                  </button>
                </li>
              ))}
            </ol>

            <div className="wizard-body" key={step}>
              {step === 0 && (
                <div className="form-stack">
                  <Field label="Describe your idea" error={errors.concept} hint={`${form.concept.length}/600 · meaning, imagery, mood, anything you’re sure about`}>
                    <textarea rows={5} maxLength={600} value={form.concept} onChange={(e) => set('concept', e.target.value)} placeholder="e.g. A fine line wild rose wrapping a dagger, delicate, no colour, for my left forearm…" />
                  </Field>
                  <div>
                    <span className="field-label">Style</span>
                    <div className="pill-row">
                      {STYLE_TAGS.map((t) => <Pill key={t} active={form.styles.includes(t)} onClick={() => toggleIn('styles', t)}>{t}</Pill>)}
                    </div>
                    {errors.styles && <p className="field-error">{errors.styles}</p>}
                  </div>
                </div>
              )}
              {step === 1 && (
                <div className="wizard-split">
                  <div>
                    <span className="field-label">Placement {form.placement && <b className="accent">· {form.placement}</b>}</span>
                    <BodyMap value={form.placement} onChange={(v) => set('placement', v)} />
                    {errors.placement && <p className="field-error">{errors.placement}</p>}
                  </div>
                  <div className="size-box">
                    <span className="field-label">Approximate size</span>
                    <div className="seg">
                      {['in', 'cm'].map((u) => <button key={u} type="button" className={form.unit === u ? 'is-active' : ''} onClick={() => switchUnit(u)}>{u}</button>)}
                    </div>
                    <p className="size-readout mono">{form.size}<small>{form.unit}</small></p>
                    <input type="range" min={1} max={sizeMax} value={form.size} onChange={(e) => set('size', +e.target.value)} aria-label="Size" />
                    <div className="size-preview"><span style={{ width: `${(form.size / sizeMax) * 100}%`, height: `${(form.size / sizeMax) * 100}%` }} /></div>
                    <p className="small muted">Longest side. Fine line work under 1 in may blur over time.</p>
                  </div>
                </div>
              )}
              {step === 2 && (
                <div className="form-stack">
                  <p className="muted small">Optional but very helpful: references, the spot on your body, or art you love. Vera won’t copy other artists’ tattoos.</p>
                  <Dropzone files={form.images} onChange={(v) => set('images', v)} />
                </div>
              )}
              {step === 3 && (
                <div className="form-stack">
                  <div>
                    <span className="field-label">Budget</span>
                    <div className="tier-row">
                      {BUDGET_TIERS.map((t) => (
                        <button key={t.label} type="button" className={`tier ${Math.abs(form.budget - t.value) < 1 ? 'is-active' : ''}`} onClick={() => set('budget', t.value)}>
                          <b>{t.label}</b><span className="mono">{t.range}</span>
                        </button>
                      ))}
                    </div>
                    <div className="budget-slider">
                      <input type="range" min={150} max={2000} step={25} value={form.budget} onChange={(e) => set('budget', +e.target.value)} aria-label="Budget" />
                      <span className="mono">{money(form.budget)}{form.budget >= 2000 ? '+' : ''}</span>
                    </div>
                  </div>
                  <div>
                    <span className="field-label">Preferred days</span>
                    <div className="pill-row">
                      {WEEKDAYS.map((d) => <Pill key={d} active={form.days.includes(d)} onClick={() => toggleIn('days', d)}>{d}</Pill>)}
                    </div>
                    {errors.days && <p className="field-error">{errors.days}</p>}
                  </div>
                  <div className="field-row">
                    <Field label="Name" error={errors.name}><input value={form.name} onChange={(e) => set('name', e.target.value)} placeholder="Your name" autoComplete="name" /></Field>
                    <Field label="Instagram" error={errors.instagram}><input value={form.instagram} onChange={(e) => set('instagram', e.target.value)} onBlur={() => set('instagram', normIg(form.instagram))} placeholder="@yourhandle" /></Field>
                  </div>
                  <Field label="Email" error={errors.email}><input type="email" value={form.email} onChange={(e) => set('email', e.target.value)} placeholder="you@example.com" autoComplete="email" /></Field>
                  <Check checked={form.adult} onChange={(v) => set('adult', v)} error={errors.adult}>I confirm I am 18 or older.</Check>
                </div>
              )}
            </div>

            <div className="wizard-foot">
              <button className="btn btn-ghost" disabled={step === 0} onClick={() => setStep(step - 1)}>Back</button>
              <span className="mono small muted">Step {step + 1} / 4</span>
              <button className="btn btn-primary" onClick={next}>{step === 3 ? 'Send request' : 'Continue'}</button>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
