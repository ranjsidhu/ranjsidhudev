const BOLTS = Array.from({ length: 12 }, (_, i) => i * 30);
const SPOKES = [0, 60, 120];

/** The basement vault. The wheel turns on hover. */
export default function VaultDoor() {
  return (
    <svg className="vault-door" viewBox="0 0 400 400" aria-hidden="true">
      <path fill="#a8894f" d="M352 120h34v50h-34ZM352 230h34v50h-34Z" />
      <circle cx="200" cy="200" r="184" fill="#a8894f" />
      <circle cx="200" cy="200" r="168" fill="#f0d08a" />
      <path fill="#d9b566" d="M200 32a168 168 0 0 1 0 336Z" />
      <circle cx="200" cy="200" r="128" fill="#a8894f" />
      <circle cx="200" cy="200" r="120" fill="#e5c47a" />
      {BOLTS.map((angle) => (
        <circle
          key={angle}
          cx="200"
          cy="52"
          r="9"
          fill="#7a6136"
          transform={`rotate(${angle} 200 200)`}
        />
      ))}
      <g className="vault-wheel">
        {SPOKES.map((angle) => (
          <g key={angle} transform={`rotate(${angle} 200 200)`}>
            <path stroke="#1d1813" strokeWidth="14" d="M200 104v192" />
            <circle cx="200" cy="100" r="13" fill="#e5432d" />
            <circle cx="200" cy="300" r="13" fill="#e5432d" />
          </g>
        ))}
        <circle
          cx="200"
          cy="200"
          r="66"
          fill="none"
          stroke="#1d1813"
          strokeWidth="13"
        />
        <circle cx="200" cy="200" r="24" fill="#1d1813" />
      </g>
    </svg>
  );
}
