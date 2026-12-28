import React from 'react';

/**
 * Custom botanical SVG artwork for Word Burst's Word Garden.
 * Palette: sage green, mint, butter yellow, soft peach, cream, muted lavender.
 */

const BLOOM_PALETTES = [
  { petal: '#f6b99c', center: '#f2c94c' }, // soft peach
  { petal: '#c9bde6', center: '#f2c94c' }, // muted lavender
  { petal: '#fbe088', center: '#e59a6e' }, // butter yellow
  { petal: '#9ad4be', center: '#f6e29c' }, // soft mint
  { petal: '#f4c7b8', center: '#8e7cb5' }, // blush peach
];

const STEM_SLOTS = [
  { x: 11, h: 48, bend: -5 },
  { x: 22, h: 66, bend: 4 },
  { x: 34, h: 56, bend: -4 },
  { x: 47, h: 74, bend: 3 },
  { x: 59, h: 62, bend: -5 },
  { x: 71, h: 72, bend: 5 },
  { x: 82, h: 54, bend: -3 },
  { x: 91, h: 44, bend: 4 },
  { x: 28, h: 42, bend: 3 },
  { x: 64, h: 44, bend: -4 },
  { x: 40, h: 40, bend: 4 },
  { x: 76, h: 42, bend: -3 },
];

export function WordGardenCanvas({ bloomCount = 0, targetCount = 6, compact = false }) {
  const capped = Math.min(STEM_SLOTS.length, bloomCount);
  const ratio = targetCount > 0 ? Math.min(1, bloomCount / targetCount) : 0;
  const h = compact ? 96 : 138;

  return (
    <svg
      viewBox="0 0 100 44"
      preserveAspectRatio="xMidYMax slice"
      className="wb-garden-svg"
      style={{ width: '100%', height: h, display: 'block' }}
      aria-hidden="true"
    >
      {/* Soft warm sky horizon */}
      <rect x="0" y="0" width="100" height="44" fill="transparent" />
      {/* Gentle butter-yellow morning sun */}
      <circle cx="88" cy="11" r="5" fill="#fae596" opacity="0.88" />
      {/* Rolling sage hills */}
      <path d="M0 36 Q22 28 48 34 T100 32 L100 44 L0 44 Z" fill="#cde1cf" />
      <path d="M0 39 Q28 33 56 38 T100 36 L100 44 L0 44 Z" fill="#a8c9b0" />
      {/* Garden stone path */}
      <path d="M44 44 Q48 39 52 37 Q55 39 58 44 Z" fill="#f3e8d2" opacity="0.85" />

      {/* Sprouts / growing stems for empty slots up to target */}
      {STEM_SLOTS.slice(0, Math.min(STEM_SLOTS.length, Math.max(targetCount, capped))).map((slot, idx) => {
        const isBloomed = idx < capped;
        const pal = BLOOM_PALETTES[idx % BLOOM_PALETTES.length];
        const baseY = 40.5;
        const stemHeight = isBloomed ? Math.min(16, slot.h * 0.21) : 5;
        const topX = slot.x + (isBloomed ? slot.bend * 0.45 : 0);
        const topY = baseY - stemHeight;
        const midX = slot.x + slot.bend * 0.22;
        const midY = baseY - stemHeight * 0.5;

        return (
          <g key={idx} className={isBloomed ? 'wb-bloom-group' : 'wb-sprout-group'}>
            {/* Stem */}
            <path
              d={`M ${slot.x} ${baseY} Q ${midX} ${midY} ${topX} ${topY}`}
              fill="none"
              stroke={isBloomed ? '#4d8262' : '#7ba688'}
              strokeWidth={isBloomed ? '0.9' : '0.6'}
              strokeLinecap="round"
            />
            {/* Leaves */}
            <ellipse
              cx={midX - 1.7}
              cy={midY + 0.8}
              rx={isBloomed ? 2.1 : 1.1}
              ry={isBloomed ? 0.95 : 0.55}
              transform={`rotate(-28 ${midX - 1.7} ${midY + 0.8})`}
              fill={isBloomed ? '#6ca884' : '#96c4a4'}
            />
            {isBloomed && (
              <ellipse
                cx={midX + 1.8}
                cy={midY + 0.4}
                rx={1.9}
                ry={0.85}
                transform={`rotate(26 ${midX + 1.8} ${midY + 0.4})`}
                fill="#80ba97"
              />
            )}

            {/* Blooming flower head */}
            {isBloomed && (
              <g transform={`translate(${topX}, ${topY})`}>
                {[0, 72, 144, 216, 288].map((deg) => (
                  <circle
                    key={deg}
                    cx={Math.cos((deg * Math.PI) / 180) * 2.1}
                    cy={Math.sin((deg * Math.PI) / 180) * 2.1}
                    r="1.95"
                    fill={pal.petal}
                  />
                ))}
                <circle cx="0" cy="0" r="1.4" fill={pal.center} />
              </g>
            )}
          </g>
        );
      })}

      {/* Small butterfly appears once halfway to goal */}
      {ratio >= 0.5 && (
        <g transform="translate(26, 11)" opacity="0.9">
          <ellipse cx="-1.6" cy="0" rx="1.8" ry="1.2" transform="rotate(-24 -1.6 0)" fill="#b9a9dc" />
          <ellipse cx="1.6" cy="0" rx="1.8" ry="1.2" transform="rotate(24 1.6 0)" fill="#f6b99c" />
          <line x1="0" y1="-1.2" x2="0" y2="1.2" stroke="#4a4056" strokeWidth="0.4" />
        </g>
      )}
    </svg>
  );
}

export function BloomEmblem({ size = 60 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 68 68" aria-hidden="true">
      <rect x="2" y="2" width="64" height="64" rx="20" fill="#e6f2e8" stroke="#bfd8c5" strokeWidth="1.5" />
      <path d="M34 52 L34 32" stroke="#4d8262" strokeWidth="3" strokeLinecap="round" />
      <ellipse cx="26" cy="43" rx="7" ry="3.5" transform="rotate(-28 26 43)" fill="#7ab392" />
      <ellipse cx="42" cy="40" rx="6.5" ry="3.2" transform="rotate(28 42 40)" fill="#94cab0" />
      {[0, 72, 144, 216, 288].map((deg, i) => (
        <circle
          key={deg}
          cx={34 + Math.cos((deg * Math.PI) / 180) * 9}
          cy={25 + Math.sin((deg * Math.PI) / 180) * 9}
          r="7.5"
          fill={i % 2 === 0 ? '#f6b99c' : '#c9bde6'}
        />
      ))}
      <circle cx="34" cy="25" r="6" fill="#f7da78" />
    </svg>
  );
}

export function FloatingLettersLayer({ lang = 'en' }) {
  const letters =
    lang === 'hi'
      ? ['क', 'अ', 'स', 'म', 'प', 'र', 'व', 'न']
      : lang === 'mr'
      ? ['ळ', 'प', 'स', 'म', 'क', 'ग', 'न', 'व']
      : ['A', 'B', 'M', 'S', 'P', 'R', 'L', 'G'];

  const positions = [
    { top: '8%', left: '4%', rot: '-12deg' },
    { top: '16%', left: '92%', rot: '14deg' },
    { top: '42%', left: '2%', rot: '9deg' },
    { top: '55%', left: '95%', rot: '-10deg' },
    { top: '76%', left: '5%', rot: '-8deg' },
    { top: '84%', left: '91%', rot: '11deg' },
    { top: '6%', left: '48%', rot: '6deg' },
    { top: '30%', left: '89%', rot: '-7deg' },
  ];

  return (
    <div className="wb-floating-letters" aria-hidden="true">
      {letters.map((ltr, i) => (
        <span
          key={`${lang}-${i}`}
          className="wb-float-glyph"
          style={{
            top: positions[i].top,
            left: positions[i].left,
            transform: `rotate(${positions[i].rot})`,
            animationDelay: `${i * 0.7}s`,
          }}
        >
          {ltr}
        </span>
      ))}
    </div>
  );
}
