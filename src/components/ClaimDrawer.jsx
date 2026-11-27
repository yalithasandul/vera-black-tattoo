import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useStore } from '../store';
import { useToast } from './Toast';
import { ArtImage } from '../art/FlashArt';
import SlotPicker from './SlotPicker';
import { lockScroll } from '../hooks/useExperience';
import { ARTIST, PLACEMENTS } from '../data/seed';
import { Check, EMAIL_RE, Field, IG_RE, Pill, fmtDate, hrs, money, normIg } from './ui';

const STEPS = ['Placement', 'Date & Time', 'Your Details', 'Deposit'];

const fmtCard = (v) => v.replace(/\D/g, '').slice(0, 16).replace(/(.{4})/g, '$1 ').trim();
const fmtExp = (v) => {
  const d = v.replace(/\D/g, '').slice(0, 4);
  return d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d;
};
function luhn(num) {
  const s = num.replace(/\D/g, '');
  let sum = 0;
  for (let i = 0; i < s.length; i++) {
    let n = +s[s.length - 1 - i];
    if (i % 2) { n *= 2; if (n > 9) n -= 9; }
    sum += n;
  }
  return s.length >= 13 && sum % 10 === 0;
}
function expOk(v) {
  const [m, y] = v.split('/').map(Number);
  if (!m || m > 12 || y == null || isNaN(y)) return false;
  const now = new Date();
  const yy = 2000 + y;
  return yy > now.getFullYear() || (yy === now.getFullYear() && m >= now.getMonth() + 1);
}

export default function ClaimDrawer({ item, onClose }) {
  const { claimFlash, flash } = useStore();
  const toast = useToast();
  const [step, setStep] = useState(0);
  const [form, setForm] = useState({ placement: '', date: '', time: '', name: '', email: '', instagram: '', adult: false, card: '', exp: '', cvc: '', agree: false });
  const [errors, setErrors] = useState({});
  const [paying, setPaying] = useState(false);
  const [receipt, setReceipt] = useState(null);
  const [closing, setClosing] = useState(false);
  const panel = useRef(null);
  const deposit = ARTIST.depositAmount;
  const set = (k, v) => { setForm((f) => ({ ...f, [k]: v })); setErrors((e) => ({ ...e, [k]: undefined })); };

  const close = () => {
    if (paying) return;
    setClosing(true);
    setTimeout(onClose, 260);
  };
  const closeRef = useRef(close);
  closeRef.current = close;

  // Escape to close, focus trap, scroll lock.
  useEffect(() => {
    const prev = document.activeElement;
    lockScroll(true);
    panel.current?.focus();
    const onKey = (e) => {
      if (e.key === 'Escape') closeRef.current();
      if (e.key === 'Tab' && panel.current) {
        const els = panel.current.querySelectorAll('button:not([disabled]),input,select,textarea,[tabindex="0"]');
        if (!els.length) return;
        const first = els[0], last = els[els.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => { window.removeEventListener('keydown', onKey); lockScroll(false); prev?.focus?.(); };
  }, []);

  useEffect(() => { panel.current?.querySelector('.drawer-body')?.scrollTo(0, 0); }, [step]);

  const validate = () => {
    const e = {};
    if (step === 0 && !form.placement) e.placement = 'Choose where you’d like it.';
    if (step === 1) {
      if (!form.date) e.date = 'Pick a date.';
      else if (!form.time) e.date = 'Pick a time slot.';
    }
    if (step === 2) {
      if (form.name.trim().length < 2) e.name = 'Enter your full name.';
      if (!EMAIL_RE.test(form.email.trim())) e.email = 'Enter a valid email address.';
      if (!IG_RE.test(normIg(form.instagram))) e.instagram = 'Enter your Instagram handle, e.g. @yourname.';
      if (!form.adult) e.adult = 'You must be 18 or older to book.';
    }
    if (step === 3) {
      if (!luhn(form.card)) e.card = 'Card number looks invalid. Try 4242 4242 4242 4242.';
      if (!expOk(form.exp)) e.exp = 'Use a future MM/YY.';
      if (!/^\d{3,4}$/.test(form.cvc)) e.cvc = '3–4 digits.';
      if (!form.agree) e.agree = 'Please accept the deposit policy.';
    }
    setErrors(e);
    const keys = Object.keys(e);
    if (keys.length) toast(e[keys[0]], 'error');
    return !keys.length;
  };

  const next = () => {
    if (!validate()) return;
    if (step < 3) return setStep(step + 1);
    // Re-check in case it was claimed (e.g. in another tab / admin toggle).
    const live = flash.find((f) => f.id === item.id);
    if (!live || live.status !== 'Available') { toast('Sorry, this piece was just claimed.', 'error'); return close(); }
    setPaying(true);
    setTimeout(() => {
      const res = claimFlash(item, {
        placement: form.placement, date: form.date, time: form.time,
        name: form.name.trim(), email: form.email.trim(), instagram: normIg(form.instagram),
        card: form.card.slice(-4),
      });
      setPaying(false);
      setReceipt(res);
      toast(`Deposit paid. “${item.title}” is yours!`);
    }, 1300);
  };

  return createPortal(
    <div className={`drawer-wrap ${closing ? 'is-closing' : ''}`}>
      <div className="drawer-scrim" onClick={close} />
      <aside className="drawer" role="dialog" aria-modal="true" aria-label={`Claim ${item.title}`} ref={panel} tabIndex={-1} data-lenis-prevent>
        <header className="drawer-head">
          <div className="drawer-thumb"><ArtImage image={item.image} art={item.art} alt="" /></div>
          <div>
            <p className="eyebrow mono">Claim flash</p>
            <h3>{item.title}</h3>
            <p className="mono small muted">{money(item.price)} · {hrs(item.hours)} · {item.size}</p>
          </div>
          <button className="icon-btn" aria-label="Close" onClick={close}>×</button>
        </header>

        {!receipt && (
          <div className="stepper">
            {STEPS.map((s, i) => (
              <button key={s} className={`stepper-item ${i === step ? 'is-active' : ''} ${i < step ? 'is-done' : ''}`} disabled={i > step || paying} onClick={() => setStep(i)}>
                <span className="mono">{String(i + 1).padStart(2, '0')}</span> {s}
              </button>
            ))}
          </div>
        )}

        <div className="drawer-body">
          {receipt ? (
            <Receipt r={receipt} item={item} />
          ) : step === 0 ? (
            <>
              <h4>Where’s it going?</h4>
              <p className="muted small">Recommended size is {item.size}. Placement may adjust it slightly.</p>
              <div className="pill-row">
                {PLACEMENTS.map((p) => <Pill key={p} active={form.placement === p} onClick={() => set('placement', p)}>{p}</Pill>)}
              </div>
              {errors.placement && <p className="field-error">{errors.placement}</p>}
            </>
          ) : step === 1 ? (
            <>
              <h4>Pick your session</h4>
              <p className="muted small">Next three weeks. Closed Sundays and Mondays. Allow {hrs(item.hours)}.</p>
              <SlotPicker date={form.date} time={form.time} onDate={(v) => set('date', v)} onTime={(v) => set('time', v)} />
              {errors.date && <p className="field-error">{errors.date}</p>}
            </>
          ) : step === 2 ? (
            <div className="form-stack">
              <h4>Your details</h4>
              <Field label="Full name" error={errors.name}>
                <input value={form.name} onChange={(e) => set('name', e.target.value)} autoComplete="name" placeholder="Alex Moreno" />
              </Field>
              <Field label="Email" error={errors.email}>
                <input type="email" value={form.email} onChange={(e) => set('email', e.target.value)} autoComplete="email" placeholder="you@example.com" />
              </Field>
              <Field label="Instagram" error={errors.instagram} hint="So Vera can send your stencil preview.">
                <input value={form.instagram} onChange={(e) => set('instagram', e.target.value)} onBlur={() => set('instagram', normIg(form.instagram))} placeholder="@yourhandle" />
              </Field>
              <Check checked={form.adult} onChange={(v) => set('adult', v)} error={errors.adult}>I confirm I am 18 or older and will bring photo ID.</Check>
            </div>
          ) : (
            <div className="form-stack">
              <h4>Non-refundable deposit</h4>
              <div className="summary mono">
                <div><span>{item.title}</span><span>{money(item.price)}</span></div>
                <div className="muted"><span>{form.placement} · {fmtDate(form.date)} · {form.time}</span></div>
                <hr />
                <div className="sum-due"><span>Deposit due today</span><span>{money(deposit)}</span></div>
                <div className="muted"><span>Due at appointment</span><span>{money(item.price - deposit)}</span></div>
              </div>
              <Field label="Card number" error={errors.card} hint="Demo only: use 4242 4242 4242 4242.">
                <input inputMode="numeric" value={form.card} onChange={(e) => set('card', fmtCard(e.target.value))} placeholder="4242 4242 4242 4242" autoComplete="cc-number" />
              </Field>
              <div className="field-row">
                <Field label="Expiry" error={errors.exp}>
                  <input inputMode="numeric" value={form.exp} onChange={(e) => set('exp', fmtExp(e.target.value))} placeholder="MM/YY" autoComplete="cc-exp" />
                </Field>
                <Field label="CVC" error={errors.cvc}>
                  <input inputMode="numeric" value={form.cvc} onChange={(e) => set('cvc', e.target.value.replace(/\D/g, '').slice(0, 4))} placeholder="123" autoComplete="cc-csc" />
                </Field>
              </div>
              <Check checked={form.agree} onChange={(v) => set('agree', v)} error={errors.agree}>
                I understand the {money(deposit)} deposit is non-refundable and can be moved once with 72 hours’ notice.
              </Check>
            </div>
          )}
        </div>

        <footer className="drawer-foot">
          {receipt ? (
            <button className="btn btn-primary btn-block" onClick={close}>Done</button>
          ) : (
            <>
              {step > 0 && <button className="btn btn-ghost" disabled={paying} onClick={() => setStep(step - 1)}>Back</button>}
              <button className={`btn btn-primary ${paying ? 'is-loading' : ''}`} disabled={paying} onClick={next}>
                {paying ? 'Processing…' : step === 3 ? `Pay ${money(deposit)} deposit` : 'Continue'}
              </button>
            </>
          )}
        </footer>
      </aside>
    </div>,
    document.body
  );
}

function Receipt({ r, item }) {
  return (
    <div className="receipt">
      <InkBurst />
      <div className="receipt-check" aria-hidden="true">✓</div>
      <h4>You’ve claimed “{item.title}”</h4>
      <p className="muted small">A confirmation was sent to {r.email}. Vera will DM {r.instagram} with your stencil before the day.</p>
      <dl className="receipt-list mono">
        <div><dt>Booking ref</dt><dd>{r.ref}</dd></div>
        <div><dt>Date</dt><dd>{fmtDate(r.date, { weekday: 'long', month: 'long', day: 'numeric' })}</dd></div>
        <div><dt>Time</dt><dd>{r.time}</dd></div>
        <div><dt>Placement</dt><dd>{r.placement}</dd></div>
        <div><dt>Deposit paid</dt><dd>{money(r.deposit)} · card ••{r.card}</dd></div>
        <div><dt>Balance due</dt><dd>{money(r.balance)}</dd></div>
      </dl>
      <p className="small muted">Eat a good meal, hydrate, and bring photo ID. See the aftercare guide below.</p>
    </div>
  );
}

function InkBurst() {
  const drops = Array.from({ length: 14 }, (_, i) => {
    const a = (i / 14) * Math.PI * 2, d = 46 + (i % 3) * 18;
    return { x: Math.cos(a) * d, y: Math.sin(a) * d, s: 4 + (i % 4) * 2.5, delay: (i % 5) * 30 };
  });
  return (
    <div className="ink-burst" aria-hidden="true">
      {drops.map((p, i) => (
        <span key={i} style={{ '--x': `${p.x}px`, '--y': `${p.y}px`, width: p.s, height: p.s, animationDelay: `${p.delay}ms` }} />
      ))}
    </div>
  );
}
