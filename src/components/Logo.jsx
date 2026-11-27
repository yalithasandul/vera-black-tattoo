// One-line signature logo, drawn like a pen stroke on load.
// Mark: a single continuous line — the needle bar comes down, loops once
// like a coil, and ends in the tip; a crimson ink drop falls last.
// Then "Vera Black" is written in, and a crimson swash underlines it.
export default function Logo({ size = 'md', name = 'Vera Black' }) {
  return (
    <span className={`logo-sig logo-sig--${size}`}>
      <svg className="logo-sig__mark" viewBox="0 0 50 60" fill="none" aria-hidden="true">
        <path
          pathLength="1"
          d="M25 3 L25 14 C25 17 17 17 17 22 C17 28 33 28 33 22 C33 17 25 17 25 22 L25 40 L23 40 L25 47 L27 40 L25 40"
        />
        <path pathLength="1" d="M19 9 L31 9 M20 33 L30 33" className="logo-sig__bar" />
        <path className="logo-sig__drop" pathLength="1" d="M25 50 C22 54 22 57 25 57.5 C28 57 28 54 25 50 Z" />
      </svg>
      <span className="logo-sig__word">
        <span className="logo-sig__text">{name}</span>
        <svg className="logo-sig__swash" viewBox="0 0 120 10" preserveAspectRatio="none" fill="none" aria-hidden="true">
          <path pathLength="1" d="M2 6 C26 1 64 1 92 5 C102 6.5 110 8 118 2" />
        </svg>
      </span>
    </span>
  );
}

// Hand-drawn underline for an emphasised word in a heading.
// Draws when its heading is revealed (see .is-in in experience.css).
export function Ink({ children, variant = 0 }) {
  const paths = [
    'M2 8 C30 3 70 2 98 6 C108 7.5 114 9 118 5',
    'M3 6 C24 9 52 9 74 6 C90 4 104 3 117 7',
    'M2 7 C20 3 38 9 58 6 C78 3 98 8 118 4',
  ];
  return (
    <em className="ink-word">
      {children}
      <svg className="ink-swash" viewBox="0 0 120 12" preserveAspectRatio="none" fill="none" aria-hidden="true">
        <path pathLength="1" d={paths[variant % paths.length]} />
      </svg>
    </em>
  );
}
