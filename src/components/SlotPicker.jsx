import { useMemo } from 'react';
import { CLOSED_DAYS, TIME_SLOTS } from '../data/seed';
import { useStore } from '../store';

const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export default function SlotPicker({ date, time, onDate, onTime }) {
  const { bookedSlots } = useStore();

  const days = useMemo(() => {
    const out = [];
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    for (let i = 1; i <= 21; i++) {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      const key = iso(d);
      const free = TIME_SLOTS.filter((t) => !bookedSlots.has(`${key} ${t}`)).length;
      out.push({ key, d, closed: CLOSED_DAYS.includes(d.getDay()), free });
    }
    return out;
  }, [bookedSlots]);

  return (
    <div className="slot-picker">
      <div className="cal-grid" role="listbox" aria-label="Choose a date">
        {days.map(({ key, d, closed, free }) => {
          const disabled = closed || free === 0;
          return (
            <button
              key={key}
              type="button"
              role="option"
              aria-selected={date === key}
              disabled={disabled}
              className={`cal-day ${date === key ? 'is-active' : ''}`}
              onClick={() => { onDate(key); onTime(''); }}
            >
              <span className="mono cal-dow">{d.toLocaleDateString('en-US', { weekday: 'short' })}</span>
              <span className="cal-num">{d.getDate()}</span>
              <span className="mono cal-mon">{closed ? 'closed' : free === 0 ? 'full' : d.toLocaleDateString('en-US', { month: 'short' })}</span>
            </button>
          );
        })}
      </div>
      {date && (
        <div className="slot-row" role="listbox" aria-label="Choose a time">
          {TIME_SLOTS.map((t) => {
            const taken = bookedSlots.has(`${date} ${t}`);
            return (
              <button key={t} type="button" role="option" aria-selected={time === t} disabled={taken} className={`slot mono ${time === t ? 'is-active' : ''}`} onClick={() => onTime(t)}>
                {taken ? <s>{t}</s> : t}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
