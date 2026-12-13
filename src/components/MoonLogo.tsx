export function MoonLogo({ s = 40, word = false }: { s?: number; word?: boolean }) {
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 12 }}>
      <svg width={s} height={s} viewBox="0 0 48 48" aria-label="The Hungry Moon">
        <defs>
          <radialGradient id="mg" cx="35%" cy="35%"><stop offset="0" stopColor="#E8C97A" stopOpacity=".35" /><stop offset="1" stopColor="#0A0A0F" stopOpacity="0" /></radialGradient>
        </defs>
        <circle cx="24" cy="24" r="22.5" fill="url(#mg)" stroke="#C9A84C" strokeWidth="1" />
        <circle cx="24" cy="24" r="18.5" fill="none" stroke="#C9A84C" strokeOpacity=".3" strokeWidth=".6" />
        <text x="24" y="31" textAnchor="middle" fontFamily="Fraunces, serif" fontSize="21" fill="#E8C97A">M</text>
      </svg>
      {word && (
        <span style={{ lineHeight: 1.05 }}>
          <span className="serif" style={{ fontSize: s * 0.42, display: "block" }}>The Hungry Moon</span>
          <span className="eyebrow" style={{ fontSize: 8.5 }}>Celestial Kitchen</span>
        </span>
      )}
    </span>
  );
}
