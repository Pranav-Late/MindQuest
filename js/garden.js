/**
 * Growing SVG Progress Garden & Questie Mascot Buddy.
 * Pure inline SVGs — lightweight, offline, accessible, respects reduced motion.
 */

export function renderGardenSvg(stage = 0) {
  const safeStage = Math.max(0, Math.min(5, Number(stage) || 0));

  const sprout = safeStage >= 1
    ? `<g class="mqg-plant">
        <path d="M160 128 C160 108 160 98 160 88" stroke="#2f9e8f" stroke-width="5" stroke-linecap="round" fill="none"/>
        <ellipse cx="148" cy="96" rx="13" ry="7" transform="rotate(-24 148 96)" fill="#5eead4"/>
        <ellipse cx="172" cy="92" rx="13" ry="7" transform="rotate(24 172 92)" fill="#34d399"/>
      </g>`
    : '';

  const sidePlants = safeStage >= 2
    ? `<g class="mqg-plant">
        <path d="M98 128 C98 112 94 102 90 92" stroke="#248a7c" stroke-width="4" stroke-linecap="round" fill="none"/>
        <ellipse cx="81" cy="100" rx="11" ry="6" transform="rotate(-28 81 100)" fill="#4ade80"/>
        <ellipse cx="99" cy="97" rx="10" ry="6" transform="rotate(20 99 97)" fill="#34d399"/>
        <path d="M222 128 C222 110 226 100 230 92" stroke="#248a7c" stroke-width="4" stroke-linecap="round" fill="none"/>
        <ellipse cx="218" cy="102" rx="10" ry="6" transform="rotate(-22 218 102)" fill="#34d399"/>
        <ellipse cx="238" cy="98" rx="11" ry="6" transform="rotate(28 238 98)" fill="#5eead4"/>
      </g>`
    : '';

  const buds = safeStage >= 3
    ? `<g>
        <circle cx="160" cy="78" r="10" fill="#c4b5fd"/>
        <circle cx="88" cy="86" r="7" fill="#fbbf24"/>
        <circle cx="231" cy="86" r="7" fill="#fb7185"/>
      </g>`
    : '';

  const blooms = safeStage >= 4
    ? `<g>
        <circle cx="160" cy="74" r="16" fill="#a78bfa" opacity="0.92"/>
        <circle cx="147" cy="74" r="8" fill="#ddd6fe"/>
        <circle cx="173" cy="74" r="8" fill="#ddd6fe"/>
        <circle cx="160" cy="61" r="8" fill="#ddd6fe"/>
        <circle cx="160" cy="87" r="8" fill="#ddd6fe"/>
        <circle cx="160" cy="74" r="6" fill="#fbbf24"/>
        <circle cx="122" cy="112" r="9" fill="#5eead4"/>
        <circle cx="122" cy="112" r="3.5" fill="#fef08a"/>
        <circle cx="198" cy="110" r="9" fill="#fb7185"/>
        <circle cx="198" cy="110" r="3.5" fill="#fef08a"/>
      </g>`
    : '';

  const sanctuary = safeStage >= 5
    ? `<g class="mqg-float">
        <circle cx="56" cy="48" r="10" fill="#fde68a" opacity="0.85"/>
        <circle cx="264" cy="44" r="8" fill="#fef08a" opacity="0.75"/>
        <path d="M112 52 Q118 42 124 52 Q118 60 112 52 Z" fill="#f9a8d4"/>
        <path d="M124 52 Q130 42 136 52 Q130 60 124 52 Z" fill="#c4b5fd"/>
        <path d="M202 58 Q207 49 212 58 Q207 65 202 58 Z" fill="#5eead4"/>
        <path d="M212 58 Q217 49 222 58 Q217 65 212 58 Z" fill="#bae6fd"/>
      </g>`
    : '';

  return `
    <svg class="mq-garden-svg" viewBox="0 0 320 156" role="img" aria-label="Progress garden stage ${safeStage} of 5">
      <defs>
        <linearGradient id="mqSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#1e293b" stop-opacity="0.18"/>
          <stop offset="100%" stop-color="#2f9e8f" stop-opacity="0.14"/>
        </linearGradient>
      </defs>
      <rect width="320" height="156" rx="18" fill="url(#mqSky)"/>
      <circle cx="272" cy="36" r="16" fill="#fde68a" opacity="0.32"/>
      <path d="M0 128 Q80 116 160 124 T320 122 L320 156 L0 156 Z" fill="#2f9e8f" opacity="0.34"/>
      <path d="M0 134 Q100 126 200 134 T320 130 L320 156 L0 156 Z" fill="#1f7a4d" opacity="0.5"/>
      <circle cx="145" cy="137" r="3" fill="#0f2618" opacity="0.45"/>
      <circle cx="176" cy="139" r="3" fill="#0f2618" opacity="0.45"/>
      ${sidePlants}
      ${sprout}
      ${buds}
      ${blooms}
      ${sanctuary}
    </svg>
  `;
}

export function renderQuestieSvg(unlocks = [], happy = false) {
  const has = (id) => unlocks.some((u) => u.id === id && u.unlocked);
  const hat = has('lotus')
    ? `<ellipse cx="48" cy="20" rx="14" ry="6" fill="#f9a8d4"/><ellipse cx="48" cy="18" rx="7" ry="8" fill="#fbcfe8"/>`
    : has('explorer')
      ? `<path d="M28 28 Q48 12 68 28 Z" fill="#38bdf8"/><rect x="24" y="26" width="48" height="6" rx="3" fill="#0284c7"/>`
      : has('sprout')
        ? `<path d="M48 26 Q48 16 48 12" stroke="#2f9e8f" stroke-width="3" fill="none"/><ellipse cx="41" cy="14" rx="7" ry="4" transform="rotate(-25 41 14)" fill="#5eead4"/><ellipse cx="55" cy="14" rx="7" ry="4" transform="rotate(25 55 14)" fill="#34d399"/>`
        : '';
  const glasses = has('glasses')
    ? `<circle cx="38" cy="46" r="8" fill="none" stroke="#38bdf8" stroke-width="2.5"/><circle cx="58" cy="46" r="8" fill="none" stroke="#38bdf8" stroke-width="2.5"/><line x1="46" y1="46" x2="50" y2="46" stroke="#38bdf8" stroke-width="2.5"/>`
    : '';
  const scarf = has('scarf')
    ? `<path d="M26 66 Q48 76 70 66" stroke="#fbbf24" stroke-width="7" stroke-linecap="round" fill="none"/><path d="M58 70 L64 86" stroke="#f59e0b" stroke-width="6" stroke-linecap="round"/>`
    : '';
  const mouth = happy
    ? `<path d="M39 55 Q48 65 57 55" stroke="#14301f" stroke-width="3" stroke-linecap="round" fill="none"/>`
    : `<path d="M41 56 Q48 61 55 56" stroke="#14301f" stroke-width="2.8" stroke-linecap="round" fill="none"/>`;

  return `
    <svg class="mq-questie-svg" viewBox="0 0 96 96" role="img" aria-label="Questie companion mascot">
      <circle cx="48" cy="50" r="28" fill="#5eead4" opacity="0.22"/>
      <rect x="22" y="24" width="52" height="50" rx="24" fill="#c4b5fd" stroke="#2f9e8f" stroke-width="3"/>
      <circle cx="38" cy="46" r="3.6" fill="#14301f"/>
      <circle cx="58" cy="46" r="3.6" fill="#14301f"/>
      <circle cx="32" cy="53" r="4" fill="#fb7185" opacity="0.45"/>
      <circle cx="64" cy="53" r="4" fill="#fb7185" opacity="0.45"/>
      ${mouth}
      ${glasses}
      ${scarf}
      ${hat}
    </svg>
  `;
}
