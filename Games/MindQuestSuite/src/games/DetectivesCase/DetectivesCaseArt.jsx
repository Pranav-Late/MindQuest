import React from 'react';

/**
 * Custom vintage flat SVG illustrations supporting The Detective's Case:
 * - SuspectPortrait: distinct illustrated portraits for every suspect
 * - EvidenceIllustration: themed evidence icons for cards & board
 * - MagnifyingGlassArt: editorial detective magnifying glass emblem
 * - WaxSealStamp: case solved / closed wax stamp for the report
 */

export function SuspectPortrait({ portrait = {}, size = 68, cleared = false, flagged = false }) {
  const {
    skin = '#d8a47c',
    hair = '#2c1e16',
    hairStyle = 'short',
    outfit = '#245e5e',
    glasses = false,
    hat = null,
    accessory = 'tie',
  } = portrait;

  const bg = cleared ? '#e4ebe7' : flagged ? '#f3e1e3' : '#ece1cb';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 80 80"
      aria-hidden="true"
      style={{ display: 'block', flexShrink: 0, borderRadius: '10px', border: '1px solid #cbbca0' }}
    >
      <rect width="80" height="80" fill={bg} />
      {/* Subtle vintage portrait vignette border */}
      <rect x="4" y="4" width="72" height="72" rx="6" fill="none" stroke="#b9a684" strokeWidth="0.8" opacity="0.55" />

      {/* Hair behind shoulders for long / bob */}
      {(hairStyle === 'long' || hairStyle === 'bob') && (
        <path
          d={
            hairStyle === 'long'
              ? 'M20 34 C19 52 17 65 22 72 L58 72 C63 65 61 52 60 34 Z'
              : 'M21 34 C20 48 22 55 26 57 L54 57 C58 55 60 48 59 34 Z'
          }
          fill={hair}
        />
      )}
      {hairStyle === 'bun' && (
        <circle cx="40" cy="18" r="10" fill={hair} />
      )}

      {/* Shoulders & Outfit */}
      <path d="M12 80 C14 61 24 55 40 55 C56 55 66 61 68 80 Z" fill={outfit} />
      {/* Collar / Shirt */}
      <path d="M31 55 L40 67 L49 55 Z" fill="#f7f1e3" />

      {/* Accessories */}
      {accessory === 'tie' && (
        <path d="M38.5 59 L41.5 59 L43 72 L40 76 L37 72 Z" fill="#7d2c36" />
      )}
      {accessory === 'scarf' && (
        <path d="M26 56 C32 63 48 63 54 56 L55 63 C48 70 32 70 25 63 Z" fill="#a86d3b" />
      )}
      {accessory === 'apron' && (
        <path d="M26 60 L54 60 L56 80 L24 80 Z" fill="#efe6d2" stroke="#c8b698" strokeWidth="1" />
      )}
      {accessory === 'badge' && (
        <rect x="47" y="64" width="9" height="11" rx="1.5" fill="#f5eedb" stroke="#8c6b2f" strokeWidth="1" />
      )}
      {accessory === 'headphones' && (
        <>
          <path d="M20 40 C20 18 60 18 60 40" fill="none" stroke="#2f2722" strokeWidth="3.5" />
          <rect x="17" y="36" width="6" height="12" rx="3" fill="#463a33" />
          <rect x="57" y="36" width="6" height="12" rx="3" fill="#463a33" />
        </>
      )}

      {/* Neck */}
      <rect x="35" y="48" width="10" height="10" rx="3" fill={skin} />

      {/* Ears */}
      <circle cx="24" cy="39" r="3.5" fill={skin} />
      <circle cx="56" cy="39" r="3.5" fill={skin} />

      {/* Head */}
      <ellipse cx="40" cy="37" rx="16" ry="18" fill={skin} />

      {/* Hair top */}
      {hairStyle === 'wavy' ? (
        <path
          d="M23 36 C22 20 34 15 44 17 C53 18 58 24 57 36 C54 27 46 25 38 26 C31 27 26 30 23 36 Z"
          fill={hair}
        />
      ) : (
        <path
          d="M24 35 C24 20 32 16 40 16 C48 16 56 20 56 35 C52 27 46 24 40 24 C34 24 28 27 24 35 Z"
          fill={hair}
        />
      )}

      {/* Hats */}
      {hat === 'cap' && (
        <g>
          <path d="M22 28 C23 16 57 16 58 28 Z" fill="#3a332e" />
          <path d="M22 28 L64 29 L62 32 L24 31 Z" fill="#2a2420" />
        </g>
      )}
      {hat === 'beret' && (
        <path d="M20 26 C18 14 54 10 60 22 C54 24 28 28 20 26 Z" fill="#5e242c" />
      )}
      {hat === 'chef' && (
        <g>
          <circle cx="31" cy="18" r="8" fill="#fbf8f0" stroke="#d9cfbc" strokeWidth="1" />
          <circle cx="40" cy="15" r="9" fill="#fbf8f0" stroke="#d9cfbc" strokeWidth="1" />
          <circle cx="49" cy="18" r="8" fill="#fbf8f0" stroke="#d9cfbc" strokeWidth="1" />
          <rect x="25" y="20" width="30" height="8" rx="2" fill="#fbf8f0" stroke="#d9cfbc" strokeWidth="1" />
        </g>
      )}

      {/* Eyes & Eyebrows */}
      <circle cx="33.5" cy="38" r="1.9" fill="#231914" />
      <circle cx="46.5" cy="38" r="1.9" fill="#231914" />
      <path d="M30 33.5 Q33.5 31.8 36.8 33.5" fill="none" stroke={hair} strokeWidth="1.4" strokeLinecap="round" />
      <path d="M43.2 33.5 Q46.5 31.8 50 33.5" fill="none" stroke={hair} strokeWidth="1.4" strokeLinecap="round" />

      {/* Glasses */}
      {glasses && (
        <g fill="none" stroke="#463529" strokeWidth="1.5">
          <circle cx="33.5" cy="38" r="5.2" />
          <circle cx="46.5" cy="38" r="5.2" />
          <line x1="38.7" y1="38" x2="41.3" y2="38" />
        </g>
      )}

      {/* Nose & Mouth */}
      <path d="M40 39 L38.8 43.5 L41.2 44" fill="none" stroke="#8a5a3c" strokeWidth="1.2" strokeLinecap="round" opacity="0.65" />
      <path d="M35.5 47.5 Q40 49.5 44.5 47.5" fill="none" stroke="#6d4332" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

export function EvidenceIllustration({ type = 'document', size = 40 }) {
  const s = size;
  const stroke = '#2d2118';
  const fillPaper = '#f6eedb';
  const accent = '#7d2c36';
  const teal = '#245e5e';
  const brass = '#8c6b2f';

  switch (type) {
    case 'footprint':
      return (
        <svg width={s} height={s} viewBox="0 0 48 48" aria-hidden="true">
          <rect x="2" y="2" width="44" height="44" rx="8" fill="#efe4ce" stroke="#cbbca0" />
          <ellipse cx="22" cy="18" rx="6" ry="9" fill="#8b6243" transform="rotate(-12 22 18)" />
          <ellipse cx="26" cy="34" rx="5" ry="6" fill="#8b6243" transform="rotate(-12 26 34)" />
          <line x1="17" y1="18" x2="27" y2="16" stroke="#f6eedb" strokeWidth="1.2" opacity="0.6" />
          <line x1="18" y1="22" x2="28" y2="20" stroke="#f6eedb" strokeWidth="1.2" opacity="0.6" />
        </svg>
      );
    case 'photo':
      return (
        <svg width={s} height={s} viewBox="0 0 48 48" aria-hidden="true">
          <rect x="2" y="2" width="44" height="44" rx="8" fill="#efe4ce" stroke="#cbbca0" />
          <rect x="9" y="10" width="30" height="28" rx="2" fill={fillPaper} stroke={stroke} strokeWidth="1.5" />
          <rect x="12" y="13" width="24" height="17" fill="#c9d7d4" stroke="#8aa09c" strokeWidth="0.8" />
          <circle cx="18" cy="19" r="3" fill={brass} />
          <path d="M12 30 L21 21 L27 26 L31 23 L36 30 Z" fill={teal} />
        </svg>
      );
    case 'clock':
      return (
        <svg width={s} height={s} viewBox="0 0 48 48" aria-hidden="true">
          <rect x="2" y="2" width="44" height="44" rx="8" fill="#efe4ce" stroke="#cbbca0" />
          <circle cx="24" cy="25" r="13" fill={fillPaper} stroke={brass} strokeWidth="2.5" />
          <circle cx="24" cy="9" r="2.5" fill="none" stroke={brass} strokeWidth="1.6" />
          <line x1="24" y1="25" x2="24" y2="17" stroke={stroke} strokeWidth="2" strokeLinecap="round" />
          <line x1="24" y1="25" x2="31" y2="28" stroke={accent} strokeWidth="2" strokeLinecap="round" />
          <circle cx="24" cy="25" r="2" fill={stroke} />
        </svg>
      );
    case 'envelope':
    case 'ticket':
      return (
        <svg width={s} height={s} viewBox="0 0 48 48" aria-hidden="true">
          <rect x="2" y="2" width="44" height="44" rx="8" fill="#efe4ce" stroke="#cbbca0" />
          <rect x="8" y="13" width="32" height="22" rx="2" fill={fillPaper} stroke={stroke} strokeWidth="1.5" />
          <path d="M8 14 L24 26 L40 14" fill="none" stroke={stroke} strokeWidth="1.5" />
          <circle cx="24" cy="25" r="3.5" fill={accent} />
        </svg>
      );
    case 'cup':
      return (
        <svg width={s} height={s} viewBox="0 0 48 48" aria-hidden="true">
          <rect x="2" y="2" width="44" height="44" rx="8" fill="#efe4ce" stroke="#cbbca0" />
          <path d="M13 18 L31 18 L29 34 C29 36 15 36 15 34 Z" fill={fillPaper} stroke={stroke} strokeWidth="1.6" />
          <path d="M31 21 C36 21 36 29 30 29" fill="none" stroke={stroke} strokeWidth="1.8" />
          <ellipse cx="22" cy="18" rx="9" ry="2.2" fill={teal} />
          <circle cx="28" cy="26" r="2" fill={accent} />
        </svg>
      );
    case 'fabric':
      return (
        <svg width={s} height={s} viewBox="0 0 48 48" aria-hidden="true">
          <rect x="2" y="2" width="44" height="44" rx="8" fill="#efe4ce" stroke="#cbbca0" />
          <path d="M12 16 Q20 11 24 20 T36 16 L34 34 Q26 37 22 29 T11 33 Z" fill={teal} stroke={stroke} strokeWidth="1.4" />
          <path d="M16 21 L31 24 M17 27 L30 29" stroke="#e4efef" strokeWidth="1" strokeDasharray="2 2" />
          <circle cx="27" cy="20" r="2.2" fill={accent} />
        </svg>
      );
    case 'tool':
      return (
        <svg width={s} height={s} viewBox="0 0 48 48" aria-hidden="true">
          <rect x="2" y="2" width="44" height="44" rx="8" fill="#efe4ce" stroke="#cbbca0" />
          <path d="M15 33 L28 20" stroke={brass} strokeWidth="4" strokeLinecap="round" />
          <path d="M27 14 C31 12 35 16 33 21 L28 20 L27 14 Z" fill={stroke} />
          <circle cx="15" cy="33" r="3" fill={accent} />
        </svg>
      );
    case 'device':
      return (
        <svg width={s} height={s} viewBox="0 0 48 48" aria-hidden="true">
          <rect x="2" y="2" width="44" height="44" rx="8" fill="#efe4ce" stroke="#cbbca0" />
          <rect x="11" y="13" width="26" height="19" rx="2" fill="#3a322c" stroke={stroke} strokeWidth="1.4" />
          <rect x="14" y="16" width="20" height="13" fill="#cfe0dd" />
          <path d="M17 24 L21 20 L25 23 L31 18" fill="none" stroke={teal} strokeWidth="1.8" strokeLinecap="round" />
          <path d="M8 35 L40 35 L37 32 L11 32 Z" fill={brass} />
        </svg>
      );
    default:
      return (
        <svg width={s} height={s} viewBox="0 0 48 48" aria-hidden="true">
          <rect x="2" y="2" width="44" height="44" rx="8" fill="#efe4ce" stroke="#cbbca0" />
          <path d="M14 9 L29 9 L35 15 L35 39 L14 39 Z" fill={fillPaper} stroke={stroke} strokeWidth="1.5" />
          <path d="M29 9 L29 15 L35 15" fill="#e5d9bf" stroke={stroke} strokeWidth="1.2" />
          <line x1="18" y1="21" x2="30" y2="21" stroke={stroke} strokeWidth="1.4" opacity="0.7" />
          <line x1="18" y1="26" x2="30" y2="26" stroke={stroke} strokeWidth="1.4" opacity="0.7" />
          <line x1="18" y1="31" x2="26" y2="31" stroke={accent} strokeWidth="1.6" />
        </svg>
      );
  }
}

export function MagnifyingGlassArt({ size = 44 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 56 56" aria-hidden="true">
      <line x1="34" y1="34" x2="49" y2="49" stroke="#5a3b28" strokeWidth="6" strokeLinecap="round" />
      <line x1="34" y1="34" x2="39" y2="39" stroke="#8c6b2f" strokeWidth="6" strokeLinecap="round" />
      <circle cx="24" cy="24" r="16" fill="#e3efef" stroke="#8c6b2f" strokeWidth="4" />
      <circle cx="24" cy="24" r="12.5" fill="none" stroke="#b9d0cf" strokeWidth="1.2" />
      <path d="M17 19 C19 15 24 14 28 16" fill="none" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" opacity="0.85" />
    </svg>
  );
}

export function WaxSealStamp({ solved = true, size = 76 }) {
  const fill = solved ? '#7d2c36' : '#6c6258';
  const ring = solved ? '#5b1f27' : '#4f463e';
  return (
    <svg width={size} height={size} viewBox="0 0 88 88" aria-hidden="true">
      <path
        d="M44 4 C51 4 56 8 62 11 C68 14 75 18 78 26 C81 33 84 40 82 48 C80 56 76 62 71 69 C66 76 58 80 49 82 C41 84 32 82 24 78 C16 74 10 66 7 57 C4 48 5 38 9 29 C13 20 20 13 29 9 C34 6 39 4 44 4 Z"
        fill={fill}
      />
      <circle cx="44" cy="44" r="29" fill="none" stroke={ring} strokeWidth="2.5" strokeDasharray="3 2" />
      <circle cx="44" cy="44" r="24" fill="none" stroke="#f5ead4" strokeWidth="1.2" opacity="0.7" />
      <text
        x="44"
        y="41"
        textAnchor="middle"
        fill="#f7eed9"
        fontSize="10"
        fontFamily="Georgia, serif"
        fontWeight="700"
        letterSpacing="1.2"
      >
        {solved ? 'CASE' : 'FILE'}
      </text>
      <text
        x="44"
        y="54"
        textAnchor="middle"
        fill="#f7eed9"
        fontSize="11"
        fontFamily="Georgia, serif"
        fontWeight="700"
        letterSpacing="1"
      >
        {solved ? 'SOLVED' : 'CLOSED'}
      </text>
    </svg>
  );
}
