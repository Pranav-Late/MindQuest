import React from 'react';

/**
 * Brainy — MindQuest's calm, friendly illustrated mascot.
 * Flat geometric character with subtle role outfits matching each game's identity:
 * - 'gardener'  (Breathe & Bloom: leaf sprout + closed smiling eyes)
 * - 'painter'   (Colour My Feelings: cobalt beret + paintbrush)
 * - 'haven'     (My Safe Haven: cozy emerald scarf + glowing brass lantern)
 * - 'wordsmith' (Word Burst: sage flower crown + tiny pencil)
 */
export default function BrainyMascot({ variant = 'gardener', size = 56, className = '' }) {
  const palette = {
    gardener: { body: '#d8e9df', border: '#5d8a72', cheek: '#f4c6d0', accent: '#7ba688' },
    painter: { body: '#fce5d4', border: '#c75b39', cheek: '#f6a89e', accent: '#2357a6' },
    haven: { body: '#e5ecd9', border: '#d99b3d', cheek: '#e8b69a', accent: '#1e5245' },
    wordsmith: { body: '#e8f0e4', border: '#4a7c5f', cheek: '#f6b99c', accent: '#b7a6dc' },
  }[variant] || { body: '#e4efe8', border: '#4a7c5f', cheek: '#f4c6d0', accent: '#7ba688' };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 80 80"
      className={className}
      aria-hidden="true"
      style={{ display: 'block', flexShrink: 0 }}
    >
      {/* Gentle brain-cloud body */}
      <g fill={palette.body} stroke={palette.border} strokeWidth="2.6" strokeLinejoin="round">
        <circle cx="28" cy="36" r="16" />
        <circle cx="52" cy="36" r="16" />
        <circle cx="27" cy="49" r="14" />
        <circle cx="53" cy="49" r="14" />
        <circle cx="40" cy="42" r="21" stroke="none" />
      </g>
      {/* Subtle brain fold curve */}
      <path
        d="M34 26 Q40 31 46 26"
        fill="none"
        stroke={palette.border}
        strokeWidth="2"
        strokeLinecap="round"
        opacity="0.55"
      />
      {/* Rosy cheeks */}
      <ellipse cx="25" cy="48" rx="4.5" ry="2.8" fill={palette.cheek} opacity="0.75" />
      <ellipse cx="55" cy="48" rx="4.5" ry="2.8" fill={palette.cheek} opacity="0.75" />

      {/* Calm happy eyes */}
      {variant === 'gardener' || variant === 'haven' ? (
        <>
          <path d="M27 42 Q31 38 35 42" fill="none" stroke="#2d3436" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M45 42 Q49 38 53 42" fill="none" stroke="#2d3436" strokeWidth="2.4" strokeLinecap="round" />
        </>
      ) : (
        <>
          <circle cx="31" cy="42" r="2.8" fill="#2d3436" />
          <circle cx="49" cy="42" r="2.8" fill="#2d3436" />
          <circle cx="32" cy="41" r="1" fill="#ffffff" />
          <circle cx="50" cy="41" r="1" fill="#ffffff" />
        </>
      )}

      {/* Gentle smile */}
      <path d="M35 50 Q40 54.5 45 50" fill="none" stroke="#2d3436" strokeWidth="2.2" strokeLinecap="round" />

      {/* Role-specific props */}
      {variant === 'gardener' && (
        <g>
          <path d="M40 21 Q38 11 40 8" fill="none" stroke="#4d8262" strokeWidth="2.5" strokeLinecap="round" />
          <ellipse cx="34" cy="11" rx="6" ry="3" transform="rotate(-24 34 11)" fill="#6ca884" />
          <ellipse cx="46" cy="10" rx="6" ry="3" transform="rotate(24 46 10)" fill="#94cab0" />
        </g>
      )}

      {variant === 'painter' && (
        <g>
          {/* Cobalt artist beret */}
          <path d="M20 26 C20 12 58 10 60 22 C48 24 30 27 20 26 Z" fill="#2357a6" stroke="#183e7a" strokeWidth="1.8" />
          <circle cx="41" cy="12" r="3" fill="#2357a6" />
          {/* Tiny paintbrush */}
          <line x1="60" y1="62" x2="73" y2="39" stroke="#8a5a3c" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M71 42 L76 34 C78 36 76 41 72 43 Z" fill="#f5b82e" stroke="#a67208" strokeWidth="1" />
        </g>
      )}

      {variant === 'haven' && (
        <g>
          {/* Cozy emerald knit scarf */}
          <path d="M21 57 Q40 65 59 57 L59 64 Q40 72 21 64 Z" fill="#1e5245" stroke="#143a30" strokeWidth="1.5" />
          {/* Tiny glowing brass lantern */}
          <circle cx="67" cy="54" r="10" fill="#f7c85c" opacity="0.28" />
          <rect x="62" y="48" width="10" height="12" rx="3" fill="#fae29f" stroke="#b57d21" strokeWidth="1.8" />
          <path d="M64 48 Q67 43 70 48" fill="none" stroke="#b57d21" strokeWidth="1.6" />
        </g>
      )}

      {variant === 'wordsmith' && (
        <g>
          {/* Botanical flower pin */}
          {[0, 72, 144, 216, 288].map((deg) => (
            <circle
              key={deg}
              cx={54 + Math.cos((deg * Math.PI) / 180) * 5.2}
              cy={24 + Math.sin((deg * Math.PI) / 180) * 5.2}
              r="3.2"
              fill="#f6b99c"
            />
          ))}
          <circle cx="54" cy="24" r="2.6" fill="#fae596" />
        </g>
      )}
    </svg>
  );
}
