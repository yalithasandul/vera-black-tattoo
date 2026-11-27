export const money = (n) => `$${Number(n).toLocaleString('en-US')}`;
export const hrs = (h) => (h < 1 ? `${Math.round(h * 60)} min` : `${h} hr${h === 1 ? '' : 's'}`);
export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export const normIg = (v) => {
  const s = v.trim().replace(/^@+/, '').replace(/\s+/g, '');
  return s ? `@${s}` : '';
};
export const IG_RE = /^@[A-Za-z0-9._]{2,30}$/;

export function fmtDate(iso, opts = { weekday: 'short', month: 'short', day: 'numeric' }) {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('en-US', opts);
}

export function Badge({ status }) {
  const cls = {
    Available: 'badge-live', Claimed: 'badge-muted', 'Pending Review': 'badge-warn',
    'Deposit Paid': 'badge-live', Approved: 'badge-ok',
  }[status] || 'badge-muted';
  return <span className={`badge ${cls}`}>{status === 'Claimed' && <LockIcon />}{status}</span>;
}

export function Pill({ active, onClick, children, ...rest }) {
  return (
    <button type="button" className={`pill ${active ? 'is-active' : ''}`} aria-pressed={!!active} onClick={onClick} {...rest}>
      {children}
    </button>
  );
}

export function Field({ label, error, hint, children }) {
  return (
    <label className={`field ${error ? 'has-error' : ''}`}>
      <span className="field-label">{label}</span>
      {children}
      {error ? <span className="field-error">{error}</span> : hint ? <span className="field-hint">{hint}</span> : null}
    </label>
  );
}

export function Check({ checked, onChange, error, children }) {
  return (
    <label className={`check ${error ? 'has-error' : ''}`}>
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span className="check-box" aria-hidden="true" />
      <span>{children}</span>
      {error && <span className="field-error">{error}</span>}
    </label>
  );
}

export function LockIcon() {
  return (
    <svg width="11" height="11" viewBox="0 0 16 16" aria-hidden="true">
      <rect x="3" y="7" width="10" height="8" rx="1.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <path d="M5.5 7V5a2.5 2.5 0 015 0v2" fill="none" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}
