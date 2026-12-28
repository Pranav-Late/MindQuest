import React from 'react';

/**
 * Clean flat vector product illustrations supporting Market Master.
 * Palette: mint green, butter yellow, sky blue, warm white, small coral accents.
 */

export function ProductIcon({ name = 'bag', size = 48 }) {
  const s = size;
  const stroke = '#21443a';

  switch (name) {
    case 'backpack':
      return (
        <svg width={s} height={s} viewBox="0 0 56 56" aria-hidden="true">
          <rect x="2" y="2" width="52" height="52" rx="14" fill="#e4f5ed" />
          <path d="M21 15 C21 9 35 9 35 15" fill="none" stroke="#187a52" strokeWidth="3" strokeLinecap="round" />
          <rect x="14" y="15" width="28" height="30" rx="8" fill="#239667" stroke={stroke} strokeWidth="2" />
          <rect x="19" y="29" width="18" height="12" rx="4" fill="#ffe17d" stroke={stroke} strokeWidth="1.8" />
          <line x1="20" y1="22" x2="36" y2="22" stroke="#e4f5ed" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    case 'shoes':
      return (
        <svg width={s} height={s} viewBox="0 0 56 56" aria-hidden="true">
          <rect x="2" y="2" width="52" height="52" rx="14" fill="#e4f2fb" />
          <path d="M10 36 L15 20 L25 23 L32 30 L45 31 C47 31 48 34 47 36 Z" fill="#1d6fa3" stroke={stroke} strokeWidth="2" strokeLinejoin="round" />
          <rect x="9" y="36" width="39" height="6" rx="3" fill="#fffdf8" stroke={stroke} strokeWidth="2" />
          <line x1="22" y1="24" x2="26" y2="21" stroke="#ffe17d" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="26" y1="27" x2="30" y2="24" stroke="#ffe17d" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    case 'notebook':
      return (
        <svg width={s} height={s} viewBox="0 0 56 56" aria-hidden="true">
          <rect x="2" y="2" width="52" height="52" rx="14" fill="#fff6d1" />
          <rect x="14" y="10" width="29" height="36" rx="4" fill="#e05a47" stroke={stroke} strokeWidth="2" />
          <rect x="18" y="10" width="25" height="36" rx="3" fill="#fffdf8" stroke={stroke} strokeWidth="1.8" />
          <rect x="23" y="17" width="14" height="5" rx="2" fill="#ffe17d" />
          <line x1="23" y1="28" x2="37" y2="28" stroke="#9ecae4" strokeWidth="2" strokeLinecap="round" />
          <line x1="23" y1="34" x2="34" y2="34" stroke="#9ecae4" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'bottle':
    case 'thermos':
      return (
        <svg width={s} height={s} viewBox="0 0 56 56" aria-hidden="true">
          <rect x="2" y="2" width="52" height="52" rx="14" fill="#e4f2fb" />
          <rect x="22" y="9" width="12" height="7" rx="2" fill="#e05a47" stroke={stroke} strokeWidth="1.8" />
          <rect x="18" y="16" width="20" height="30" rx="6" fill={name === 'thermos' ? '#187a52' : '#4fa3d9'} stroke={stroke} strokeWidth="2" />
          <rect x="21" y="25" width="14" height="9" rx="2" fill="#fffdf8" opacity="0.88" />
        </svg>
      );
    case 'apple':
      return (
        <svg width={s} height={s} viewBox="0 0 56 56" aria-hidden="true">
          <rect x="2" y="2" width="52" height="52" rx="14" fill="#fdece9" />
          <path d="M28 16 C29 10 34 9 37 11 C36 15 32 17 28 16 Z" fill="#239667" />
          <circle cx="23" cy="30" r="11" fill="#e05a47" />
          <circle cx="33" cy="30" r="11" fill="#e05a47" />
          <path d="M22 25 C21 22 24 21 25 22" stroke="#ffd1c9" strokeWidth="2.5" strokeLinecap="round" fill="none" />
        </svg>
      );
    case 'milk':
      return (
        <svg width={s} height={s} viewBox="0 0 56 56" aria-hidden="true">
          <rect x="2" y="2" width="52" height="52" rx="14" fill="#e4f2fb" />
          <path d="M18 19 L28 11 L38 19 L38 45 L18 45 Z" fill="#fffdf8" stroke={stroke} strokeWidth="2" strokeLinejoin="round" />
          <rect x="18" y="25" width="20" height="10" fill="#4fa3d9" />
          <circle cx="28" cy="30" r="3.5" fill="#fffdf8" />
        </svg>
      );
    case 'rice':
      return (
        <svg width={s} height={s} viewBox="0 0 56 56" aria-hidden="true">
          <rect x="2" y="2" width="52" height="52" rx="14" fill="#fff6d1" />
          <path d="M16 14 L40 14 L43 44 L13 44 Z" fill="#f7e7b4" stroke={stroke} strokeWidth="2" strokeLinejoin="round" />
          <rect x="18" y="24" width="20" height="10" rx="3" fill="#239667" />
          <line x1="16" y1="18" x2="40" y2="18" stroke="#e05a47" strokeWidth="2.5" />
        </svg>
      );
    case 'oil':
      return (
        <svg width={s} height={s} viewBox="0 0 56 56" aria-hidden="true">
          <rect x="2" y="2" width="52" height="52" rx="14" fill="#e4f5ed" />
          <rect x="24" y="8" width="8" height="11" rx="2" fill="#e05a47" stroke={stroke} strokeWidth="1.8" />
          <path d="M24 19 L17 27 L17 44 C17 46 39 46 39 44 L39 27 L32 19 Z" fill="#f5c942" stroke={stroke} strokeWidth="2" strokeLinejoin="round" />
          <rect x="20" y="30" width="16" height="8" rx="2" fill="#fffdf8" />
        </svg>
      );
    case 'tea':
      return (
        <svg width={s} height={s} viewBox="0 0 56 56" aria-hidden="true">
          <rect x="2" y="2" width="52" height="52" rx="14" fill="#e4f5ed" />
          <rect x="16" y="17" width="24" height="27" rx="4" fill="#187a52" stroke={stroke} strokeWidth="2" />
          <rect x="14" y="14" width="28" height="6" rx="2" fill="#ffe17d" stroke={stroke} strokeWidth="1.8" />
          <circle cx="28" cy="31" r="6" fill="#fffdf8" />
          <path d="M28 34 C28 30 31 28 32 28 C31 31 29 34 28 34 Z" fill="#239667" />
        </svg>
      );
    case 'juice':
      return (
        <svg width={s} height={s} viewBox="0 0 56 56" aria-hidden="true">
          <rect x="2" y="2" width="52" height="52" rx="14" fill="#fff6d1" />
          <path d="M29 18 L34 9 L39 10" fill="none" stroke="#e05a47" strokeWidth="2.5" strokeLinecap="round" />
          <rect x="17" y="18" width="22" height="27" rx="4" fill="#ffad42" stroke={stroke} strokeWidth="2" />
          <circle cx="28" cy="32" r="6" fill="#ffe680" />
        </svg>
      );
    case 'bread':
      return (
        <svg width={s} height={s} viewBox="0 0 56 56" aria-hidden="true">
          <rect x="2" y="2" width="52" height="52" rx="14" fill="#fff6d1" />
          <path d="M12 31 C12 18 44 18 44 31 L42 42 L14 42 Z" fill="#e6a95c" stroke={stroke} strokeWidth="2" strokeLinejoin="round" />
          <path d="M21 24 L24 31 M28 22 L30 30 M35 24 L37 31" stroke="#b3742d" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'cereal':
      return (
        <svg width={s} height={s} viewBox="0 0 56 56" aria-hidden="true">
          <rect x="2" y="2" width="52" height="52" rx="14" fill="#e4f2fb" />
          <rect x="14" y="10" width="28" height="36" rx="4" fill="#ffe17d" stroke={stroke} strokeWidth="2" />
          <circle cx="28" cy="30" r="8" fill="#e05a47" />
          <circle cx="28" cy="30" r="4" fill="#fffdf8" />
        </svg>
      );
    case 'soap':
      return (
        <svg width={s} height={s} viewBox="0 0 56 56" aria-hidden="true">
          <rect x="2" y="2" width="52" height="52" rx="14" fill="#e4f2fb" />
          <rect x="13" y="22" width="30" height="20" rx="8" fill="#7ec4e8" stroke={stroke} strokeWidth="2" />
          <circle cx="22" cy="16" r="4" fill="#fffdf8" stroke="#7ec4e8" strokeWidth="1.5" />
          <circle cx="33" cy="13" r="3" fill="#fffdf8" stroke="#7ec4e8" strokeWidth="1.5" />
        </svg>
      );
    case 'headphones':
      return (
        <svg width={s} height={s} viewBox="0 0 56 56" aria-hidden="true">
          <rect x="2" y="2" width="52" height="52" rx="14" fill="#e4f2fb" />
          <path d="M14 31 C14 14 42 14 42 31" fill="none" stroke={stroke} strokeWidth="4" strokeLinecap="round" />
          <rect x="10" y="28" width="9" height="16" rx="4" fill="#e05a47" stroke={stroke} strokeWidth="1.8" />
          <rect x="37" y="28" width="9" height="16" rx="4" fill="#e05a47" stroke={stroke} strokeWidth="1.8" />
        </svg>
      );
    case 'lamp':
      return (
        <svg width={s} height={s} viewBox="0 0 56 56" aria-hidden="true">
          <rect x="2" y="2" width="52" height="52" rx="14" fill="#fff6d1" />
          <path d="M19 44 L37 44" stroke={stroke} strokeWidth="4" strokeLinecap="round" />
          <path d="M28 44 L28 28 L19 18" fill="none" stroke={stroke} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M14 23 L26 12 L34 19 L22 30 Z" fill="#239667" stroke={stroke} strokeWidth="1.8" strokeLinejoin="round" />
          <circle cx="31" cy="24" r="3" fill="#ffe17d" />
        </svg>
      );
    case 'umbrella':
      return (
        <svg width={s} height={s} viewBox="0 0 56 56" aria-hidden="true">
          <rect x="2" y="2" width="52" height="52" rx="14" fill="#e4f2fb" />
          <path d="M10 29 C10 14 46 14 46 29 Z" fill="#e05a47" stroke={stroke} strokeWidth="2" strokeLinejoin="round" />
          <path d="M28 29 L28 41 C28 45 22 45 22 41" fill="none" stroke={stroke} strokeWidth="2.8" strokeLinecap="round" />
        </svg>
      );
    case 'calculator':
      return (
        <svg width={s} height={s} viewBox="0 0 56 56" aria-hidden="true">
          <rect x="2" y="2" width="52" height="52" rx="14" fill="#e4f5ed" />
          <rect x="14" y="10" width="28" height="36" rx="5" fill="#1d6fa3" stroke={stroke} strokeWidth="2" />
          <rect x="19" y="15" width="18" height="8" rx="2" fill="#e4f5ed" />
          <circle cx="21" cy="30" r="2.2" fill="#ffe17d" />
          <circle cx="28" cy="30" r="2.2" fill="#fffdf8" />
          <circle cx="35" cy="30" r="2.2" fill="#fffdf8" />
          <circle cx="21" cy="38" r="2.2" fill="#fffdf8" />
          <circle cx="28" cy="38" r="2.2" fill="#fffdf8" />
          <circle cx="35" cy="38" r="2.2" fill="#e05a47" />
        </svg>
      );
    case 'ball':
      return (
        <svg width={s} height={s} viewBox="0 0 56 56" aria-hidden="true">
          <rect x="2" y="2" width="52" height="52" rx="14" fill="#fdece9" />
          <circle cx="28" cy="28" r="15" fill="#e05a47" stroke={stroke} strokeWidth="2" />
          <path d="M16 20 Q28 28 40 36" fill="none" stroke="#fffdf8" strokeWidth="2" strokeDasharray="3 2" />
        </svg>
      );
    case 'lunchbox':
      return (
        <svg width={s} height={s} viewBox="0 0 56 56" aria-hidden="true">
          <rect x="2" y="2" width="52" height="52" rx="14" fill="#e4f5ed" />
          <rect x="12" y="20" width="32" height="22" rx="6" fill="#239667" stroke={stroke} strokeWidth="2" />
          <rect x="12" y="20" width="32" height="7" rx="4" fill="#ffe17d" stroke={stroke} strokeWidth="1.8" />
          <rect x="24" y="14" width="8" height="6" rx="2" fill="none" stroke={stroke} strokeWidth="2" />
        </svg>
      );
    case 'tag':
      return (
        <svg width={s} height={s} viewBox="0 0 56 56" aria-hidden="true">
          <rect x="2" y="2" width="52" height="52" rx="14" fill="#fdece9" />
          <path d="M14 28 L27 15 L42 15 L42 30 L29 43 Z" fill="#ffe17d" stroke={stroke} strokeWidth="2" strokeLinejoin="round" />
          <circle cx="35" cy="22" r="3" fill="#e05a47" />
        </svg>
      );
    default:
      return (
        <svg width={s} height={s} viewBox="0 0 56 56" aria-hidden="true">
          <rect x="2" y="2" width="52" height="52" rx="14" fill="#e4f5ed" />
          <path d="M21 20 C21 12 35 12 35 20" fill="none" stroke={stroke} strokeWidth="2.5" />
          <path d="M13 20 L43 20 L40 45 L16 45 Z" fill="#239667" stroke={stroke} strokeWidth="2" strokeLinejoin="round" />
          <circle cx="28" cy="32" r="5" fill="#ffe17d" />
        </svg>
      );
  }
}

export function BasketMascotArt({ size = 56 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect x="2" y="2" width="60" height="60" rx="18" fill="#ffe17d" />
      <path d="M18 27 L27 14" stroke="#187a52" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M46 27 L37 14" stroke="#187a52" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M12 27 L52 27 L47 48 C46 51 18 51 17 48 Z" fill="#239667" stroke="#14573c" strokeWidth="2.2" strokeLinejoin="round" />
      <line x1="23" y1="33" x2="25" y2="44" stroke="#e4f5ed" strokeWidth="2.5" strokeLinecap="round" />
      <line x1="32" y1="33" x2="32" y2="44" stroke="#e4f5ed" strokeWidth="2.5" strokeLinecap="round" />
      <line x1="41" y1="33" x2="39" y2="44" stroke="#e4f5ed" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="48" cy="18" r="7" fill="#e05a47" />
      <text x="48" y="22" textAnchor="middle" fill="#fffdf8" fontSize="10" fontWeight="700" fontFamily="sans-serif">
        ₹
      </text>
    </svg>
  );
}
