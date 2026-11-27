import { Fragment, useState } from 'react';
import { useStore } from '../store';
import { useToast } from '../components/Toast';
import { ArtImage, ART_KEYS } from '../art/FlashArt';
import { Badge, Field, fmtDate, hrs, money } from '../components/ui';
import { Ink } from '../components/Logo';

const STATUSES = ['Pending Review', 'Deposit Paid', 'Approved'];
const CATS = ['Traditional', 'Dark Art', 'Botanical', 'Micro'];
const EMPTY = { title: '', price: '', hours: '', size: '', category: 'Traditional', image: '', art: 'panther' };

function AddFlash() {
  const { addFlash } = useStore();
  const toast = useToast();
  const [f, setF] = useState(EMPTY);
  const [err, setErr] = useState({});
  const set = (k, v) => { setF((x) => ({ ...x, [k]: v })); setErr((e) => ({ ...e, [k]: undefined })); };

  const submit = (e) => {
    e.preventDefault();
    const er = {};
    if (f.title.trim().length < 2) er.title = 'Required';
    if (!(+f.price >= 50)) er.price = 'Min $50';
    if (!(+f.hours > 0 && +f.hours <= 10)) er.hours = '0.25–10';
    if (!f.size.trim()) er.size = 'Required';
    if (f.image && !/^https?:\/\/\S+$/i.test(f.image.trim())) er.image = 'Must start with http(s)://';
    setErr(er);
    if (Object.keys(er).length) return toast('Please fix the highlighted fields', 'error');
    const item = addFlash({ title: f.title.trim(), price: +f.price, hours: +f.hours, size: f.size.trim(), category: f.category, image: f.image.trim() || undefined, art: f.art });
    toast(`“${item.title}” is live in the gallery`);
    setF(EMPTY);
  };

  return (
    <form className="panel add-flash" onSubmit={submit} noValidate>
      <h3>Publish new flash</h3>
      <div className="add-grid">
        <div className="add-preview">
          <ArtImage key={f.image + f.art} image={f.image.trim() || undefined} art={f.art} alt="Preview" />
          <span className="mono small">{f.title || 'Untitled'} · {f.price ? money(f.price) : '$—'}</span>
        </div>
        <div className="form-stack">
          <Field label="Title" error={err.title}><input value={f.title} onChange={(e) => set('title', e.target.value)} placeholder="Wild Thistle" /></Field>
          <div className="field-row three">
            <Field label="Price ($)" error={err.price}><input inputMode="numeric" value={f.price} onChange={(e) => set('price', e.target.value.replace(/[^\d]/g, ''))} placeholder="220" /></Field>
            <Field label="Hours" error={err.hours}><input inputMode="decimal" value={f.hours} onChange={(e) => set('hours', e.target.value.replace(/[^\d.]/g, ''))} placeholder="2" /></Field>
            <Field label="Size" error={err.size}><input value={f.size} onChange={(e) => set('size', e.target.value)} placeholder="3–4 in" /></Field>
          </div>
          <div className="field-row">
            <Field label="Category"><select value={f.category} onChange={(e) => set('category', e.target.value)}>{CATS.map((c) => <option key={c}>{c}</option>)}</select></Field>
            <Field label="Fallback line art"><select value={f.art} onChange={(e) => set('art', e.target.value)}>{ART_KEYS.map((a) => <option key={a}>{a}</option>)}</select></Field>
          </div>
          <Field label="Image URL (optional)" error={err.image} hint="Leave blank to use the line art above.">
            <input value={f.image} onChange={(e) => set('image', e.target.value)} placeholder="https://…" />
          </Field>
          <button className="btn btn-primary">Publish live</button>
        </div>
      </div>
    </form>
  );
}

function FlashTable() {
  const { flash, toggleFlash, deleteFlash } = useStore();
  const toast = useToast();
  return (
    <div className="panel">
      <h3>Flash inventory</h3>
      <div className="table-wrap">
        <table className="table">
          <thead><tr><th>Design</th><th>Price</th><th>Time</th><th>Status</th><th /></tr></thead>
          <tbody>
            {flash.map((f) => (
              <tr key={f.id}>
                <td><div className="t-design"><span className="t-thumb"><ArtImage image={f.image} art={f.art} alt="" /></span>{f.title}</div></td>
                <td className="mono">{money(f.price)}</td>
                <td className="mono">{hrs(f.hours)}</td>
                <td>
                  <button role="switch" aria-checked={f.status === 'Available'} className="status-toggle" onClick={() => { toggleFlash(f.id); toast(`“${f.title}” marked ${f.status === 'Available' ? 'Claimed' : 'Available'}`, 'info'); }}>
                    <span className={`switch ${f.status === 'Available' ? 'is-on' : ''}`}><span /></span>
                    <Badge status={f.status} />
                  </button>
                </td>
                <td><button className="link-btn danger" onClick={() => { if (confirm(`Delete “${f.title}”?`)) { deleteFlash(f.id); toast('Design deleted', 'info'); } }}>Delete</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function StatusSelect({ value, onChange }) {
  return (
    <select className={`status-select s-${value.replace(/\s/g, '')}`} value={value} onChange={(e) => onChange(e.target.value)} onClick={(e) => e.stopPropagation()}>
      {STATUSES.map((s) => <option key={s}>{s}</option>)}
    </select>
  );
}

function Bookings() {
  const { reservations, requests, setStatus } = useStore();
  const toast = useToast();
  const [tab, setTab] = useState('reservations');
  const [open, setOpen] = useState(null);
  const change = (kind, r, s) => { setStatus(kind, r.id, s); toast(`${r.ref} → ${s}`, 'info'); };
  const rows = tab === 'reservations' ? reservations : requests;

  return (
    <div className="panel">
      <div className="panel-head">
        <h3>Incoming</h3>
        <div className="seg seg-sm">
          <button className={tab === 'reservations' ? 'is-active' : ''} onClick={() => { setTab('reservations'); setOpen(null); }}>Flash reservations <span className="mono">{reservations.length}</span></button>
          <button className={tab === 'requests' ? 'is-active' : ''} onClick={() => { setTab('requests'); setOpen(null); }}>Custom requests <span className="mono">{requests.length}</span></button>
        </div>
      </div>
      <div className="table-wrap">
        <table className="table">
          <thead>
            {tab === 'reservations'
              ? <tr><th>Ref</th><th>Client</th><th>Flash</th><th>Appointment</th><th>Status</th></tr>
              : <tr><th>Ref</th><th>Client</th><th>Concept</th><th>Budget</th><th>Status</th></tr>}
          </thead>
          <tbody>
            {rows.length === 0 && <tr><td colSpan={5} className="muted">Nothing yet.</td></tr>}
            {rows.map((r) => (
              <Fragment key={r.id}>
                <tr className="row-click" onClick={() => setOpen(open === r.id ? null : r.id)} aria-expanded={open === r.id}>
                  <td className="mono">{r.ref}</td>
                  <td><b>{r.name}</b><br /><span className="mono small muted">{r.instagram}</span></td>
                  {tab === 'reservations' ? (
                    <>
                      <td>{r.flashTitle}<br /><span className="small muted">{r.placement}</span></td>
                      <td className="mono">{fmtDate(r.date)}<br /><span className="muted">{r.time}</span></td>
                    </>
                  ) : (
                    <>
                      <td className="t-concept">{r.concept}</td>
                      <td className="mono">{money(r.budget)}</td>
                    </>
                  )}
                  <td><StatusSelect value={r.status} onChange={(s) => change(tab, r, s)} /></td>
                </tr>
                {open === r.id && (
                  <tr className="row-detail">
                    <td colSpan={5}>
                      {tab === 'reservations' ? (
                        <div className="detail mono small">
                          <span>Email: {r.email}</span><span>Deposit: {money(r.deposit)}</span><span>Balance: {money(r.balance)}</span><span>Booked: {new Date(r.createdAt).toLocaleString()}</span>
                        </div>
                      ) : (
                        <div className="detail-req">
                          <p>{r.concept}</p>
                          <div className="detail mono small">
                            <span>Email: {r.email}</span><span>Styles: {r.styles.join(', ')}</span><span>Placement: {r.placement}</span><span>Size: {r.size} {r.unit}</span><span>Days: {r.days.join(', ')}</span>
                          </div>
                          {r.images?.some((i) => i.src) && (
                            <div className="thumbs">{r.images.filter((i) => i.src).map((i) => <img key={i.id} src={i.src} alt={i.name} />)}</div>
                          )}
                          {r.images?.length > 0 && !r.images.some((i) => i.src) && <p className="small muted">{r.images.length} reference file(s): {r.images.map((i) => i.name).join(', ')}</p>}
                        </div>
                      )}
                    </td>
                  </tr>
                )}
              </Fragment>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function Admin() {
  const { flash, reservations, requests, resetDemo } = useStore();
  const toast = useToast();
  const open = flash.filter((f) => f.status === 'Available').length;
  const deposits = reservations.filter((r) => r.status !== 'Pending Review').reduce((s, r) => s + r.deposit, 0);
  const pending = requests.filter((r) => r.status === 'Pending Review').length;

  return (
    <section className="section admin">
      <div className="section-head row">
        <div>
          <span className="eyebrow mono">Artist View · Demo</span>
          <h2>Studio <Ink variant={2}>dashboard</Ink></h2>
        </div>
        <button className="btn btn-ghost" onClick={() => { if (confirm('Reset all demo data to the original samples?')) { resetDemo(); toast('Demo data reset', 'info'); } }}>Reset demo data</button>
      </div>
      <div className="stats">
        <div className="stat"><span className="mono">Open flash</span><b>{open}<small>/{flash.length}</small></b></div>
        <div className="stat"><span className="mono">Deposits collected</span><b>{money(deposits)}</b></div>
        <div className="stat"><span className="mono">Reservations</span><b>{reservations.length}</b></div>
        <div className="stat accent-stat"><span className="mono">Requests to review</span><b>{pending}</b></div>
      </div>
      <Bookings />
      <div className="admin-cols">
        <AddFlash />
        <FlashTable />
      </div>
    </section>
  );
}
