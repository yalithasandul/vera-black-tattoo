const DEFAULT = ['Fine Line', 'Blackwork', 'Flash drops monthly', 'Custom by request', 'Healed sharp', 'Portland, OR'];

export default function Marquee({ items = DEFAULT, reverse = false }) {
  const row = [...items, ...items];
  return (
    <div className={`marquee ${reverse ? 'is-reverse' : ''}`} aria-hidden="true">
      <div className="marquee-track">
        {[0, 1].map((k) => (
          <div className="marquee-set" key={k}>
            {row.map((t, i) => (
              <span key={i}>{i % 2 ? <em>{t}</em> : t}<span className="marquee-star">✦</span></span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
