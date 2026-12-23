/** A red British pillar box, for post. */
export default function PillarBox() {
  return (
    <svg className="pillar-box" viewBox="0 0 160 340" aria-hidden="true">
      <path fill="#1d1813" d="M22 306h116v34H22Z" />
      <path fill="#d12c1f" d="M30 70h100v238H30Z" />
      <path fill="#a51f16" d="M98 70h32v238H98Z" />
      <path fill="#d12c1f" d="M16 52h128v24H16ZM34 52C36 14 124 14 126 52Z" />
      <path fill="#a51f16" d="M98 52h46v24H98ZM80 24c26 0 44 10 46 28H98Z" />
      <path fill="#1d1813" d="M44 100h72v14H44Z" />
      <path fill="#fff3dc" d="M54 136h52v44H54Z" />
      <path
        stroke="#1d1813"
        strokeWidth="3"
        d="M62 148h36M62 158h36M62 168h22"
      />
      <path
        fill="none"
        stroke="#7f160f"
        strokeWidth="3"
        d="M42 126h76v168H42Z"
      />
      <circle cx="108" cy="222" r="5" fill="#ffc72c" />
    </svg>
  );
}
