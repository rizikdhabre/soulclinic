import styles from "./Footer.module.css";

// An illustrated shoreline. The water and the sky meet at 58% of the scene.
function Lake() {
  return (
    <svg className={styles.lake} viewBox="0 0 1440 400" preserveAspectRatio="none" fill="none">
      <defs>
        <linearGradient id="soul-mist" x2="0" y2="1">
          <stop stopColor="currentColor" />
          <stop offset="1" stopColor="currentColor" stopOpacity=".03" />
        </linearGradient>
        <linearGradient id="soul-shimmer" className={styles.rays} gradientUnits="userSpaceOnUse" x1="0" x2="1440">
          <stop stopColor="currentColor" stopOpacity="0" />
          <stop offset=".5" stopColor="currentColor" />
          <stop offset="1" stopColor="currentColor" stopOpacity="0" />
        </linearGradient>
        <path id="soul-hills" d="M-12 44 Q40 42 121 95 T298 136 Q337 132 409 164 T567 199 Q641 203 700 222 L769 224 Q823 202 899 188 T1063 142 Q1109 130 1156 132 T1279 103 Q1377 43 1450 56 V232 H-12Z" />
      </defs>
      <g fill="url(#soul-mist)">
        <use href="#soul-hills" opacity=".28" transform="translate(1440 -94) scale(-1 1.4)" />
        <use href="#soul-hills" opacity=".52" />
        <use href="#soul-hills" opacity=".78" transform="translate(1440 68) scale(-1 .71)" />
      </g>
      <g className={styles.shore}>
        <path d="M0 93 C92 126 126 184 267 177 S435 223 586 231 L0 247Z" />
        <path d="M1440 121 C1362 178 1256 149 1163 186 S1011 212 893 232 L1440 249Z" />
      </g>
      <g className={styles.rays} stroke="url(#soul-shimmer)">
        <path d="M30 232h1380" strokeWidth="1.6" />
        <path d="M395 233h650" strokeWidth="3" opacity=".48" />
        <g className={styles.glints} stroke="currentColor">
          {Array.from({ length: 38 }, (_, i) => {
            const x = 720 + ((i * 37 % 81) - 40) * (1 + i / 13);
            const r = 7 + i * 43 % 97;
            return <path key={i} d={`M${x - r} ${235 + i * 2.4}h${r * 2}`} opacity={.86 - i / 45} />;
          })}
        </g>
        <ellipse cx="720" cy="244" rx="209" ry="9" opacity=".55" />
        <ellipse cx="720" cy="248" rx="352" ry="18" opacity=".34" />
        <ellipse cx="720" cy="253" rx="558" ry="33" opacity=".22" />
      </g>
    </svg>
  );
}

export default function Lotus() {
  return (
    <div className={styles.scene} aria-hidden="true">
      <Lake />
      <svg className={styles.lotus} viewBox="0 0 480 400" fill="none">
        <defs>
          <linearGradient id="soul-petal" x1=".08" y1=".98" x2=".6" y2="0">
            <stop stopColor="var(--glow)" stopOpacity=".97" />
            <stop offset=".32" stopColor="var(--petal)" stopOpacity=".94" />
            <stop offset=".74" stopColor="var(--petal)" stopOpacity=".81" />
            <stop offset="1" stopColor="var(--glow)" stopOpacity=".72" />
          </linearGradient>
          <g id="soul-leaf" stroke="currentColor">
            <path d="M0 0 C-46 -63 -49 -95 0 -154 C49 -95 46 -63 0 0Z" fill="url(#soul-petal)" strokeWidth="1.55" />
            <path d="M0 0 C-37 -67 -45 -99 0 -151 C45 -99 37 -67 0 0Z" opacity=".6" />
            <path d="M0 0 Q-49 -94 0 -151 Q49 -94 0 0Z M0 0 Q-25 -90 0 -151 Q25 -90 0 0Z M0 0V-151" opacity=".28" strokeWidth=".85" />
          </g>
        </defs>
        <g transform="translate(240 232)">
          <g stroke="currentColor" strokeWidth=".65">
            <path d="M-169 0a169 169 0 0 1 338 0" opacity=".32" />
            <path d="M-178 0a178 178 0 0 1 356 0" strokeDasharray="1 6" opacity=".5" />
          </g>
          {[0, -1, 1, -2, 2, -3, 3].map(i => (
            <g key={i} className={styles.petal} style={{ "--angle": `${i * 25}deg`, "--delay": `${Math.abs(i) * .105}s` }}>
              <use href="#soul-leaf" />
            </g>
          ))}
          <path d="M0 -182 Q1 -170 8 -169 Q1 -168 0 -156 Q-1 -168 -8 -169 Q-1 -170 0 -182" fill="currentColor" />
          <g className={styles.fireflies} fill="currentColor">
            {Array.from({ length: 37 }, (_, i) => (
              <circle key={i} cx={i * 59 % 463 - 231} cy={-(i * i * 7 % 145) - 12} r={i % 4 ? .9 : 1.65} />
            ))}
          </g>
        </g>
      </svg>
    </div>
  );
}
