import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { SEED_FLASH, SEED_RESERVATIONS, SEED_REQUESTS } from './data/seed';

const KEY = 'inkdrop-v4'; // v4: traced panther + dagger, dagger available
const StoreCtx = createContext(null);

const fresh = () => ({
  flash: SEED_FLASH,
  reservations: SEED_RESERVATIONS,
  requests: SEED_REQUESTS,
  adminMode: false,
});

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    if (saved && Array.isArray(saved.flash)) return { ...fresh(), ...saved };
  } catch { /* ignore corrupt storage */ }
  return fresh();
}

const uid = (p) => `${p}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`;
const ref = (p) => `${p}-${Math.floor(2100 + Math.random() * 7900)}`;

export function StoreProvider({ children }) {
  const [state, setState] = useState(load);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      // Quota exceeded (large reference images): retry without image data.
      const slim = { ...state, requests: state.requests.map((r) => ({ ...r, images: r.images.map((i) => ({ name: i.name })) })) };
      try { localStorage.setItem(KEY, JSON.stringify(slim)); } catch { /* give up quietly */ }
    }
  }, [state]);

  const addFlash = useCallback((data) => {
    const item = { id: uid('f'), status: 'Available', art: 'peony', ...data };
    setState((s) => ({ ...s, flash: [item, ...s.flash] }));
    return item;
  }, []);

  const toggleFlash = useCallback((id) => {
    setState((s) => ({ ...s, flash: s.flash.map((f) => (f.id === id ? { ...f, status: f.status === 'Available' ? 'Claimed' : 'Available' } : f)) }));
  }, []);

  const deleteFlash = useCallback((id) => {
    setState((s) => ({ ...s, flash: s.flash.filter((f) => f.id !== id) }));
  }, []);

  const claimFlash = useCallback((flash, booking) => {
    const res = {
      id: uid('r'), ref: ref('VB'), flashId: flash.id, flashTitle: flash.title,
      deposit: 50, balance: flash.price - 50, status: 'Deposit Paid', createdAt: new Date().toISOString(), ...booking,
    };
    setState((s) => ({
      ...s,
      flash: s.flash.map((f) => (f.id === flash.id ? { ...f, status: 'Claimed' } : f)),
      reservations: [res, ...s.reservations],
    }));
    return res;
  }, []);

  const submitRequest = useCallback((data) => {
    const req = { id: uid('c'), ref: ref('CR'), status: 'Pending Review', createdAt: new Date().toISOString(), ...data };
    setState((s) => ({ ...s, requests: [req, ...s.requests] }));
    return req;
  }, []);

  const setStatus = useCallback((kind, id, status) => {
    setState((s) => ({ ...s, [kind]: s[kind].map((r) => (r.id === id ? { ...r, status } : r)) }));
  }, []);

  const setAdminMode = useCallback((adminMode) => setState((s) => ({ ...s, adminMode })), []);
  const resetDemo = useCallback(() => setState((s) => ({ ...fresh(), adminMode: s.adminMode })), []);

  // Slots already booked, as "YYYY-MM-DD HH:MM".
  const bookedSlots = useMemo(() => new Set(state.reservations.map((r) => `${r.date} ${r.time}`)), [state.reservations]);

  const value = { ...state, bookedSlots, addFlash, toggleFlash, deleteFlash, claimFlash, submitRequest, setStatus, setAdminMode, resetDemo };
  return <StoreCtx.Provider value={value}>{children}</StoreCtx.Provider>;
}

export const useStore = () => useContext(StoreCtx);
