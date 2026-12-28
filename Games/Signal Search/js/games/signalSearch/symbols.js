/**
 * Symbol Catalog for Signal Search
 *
 * Grouped by visual-similarity families so higher levels can introduce
 * perceptually confusable distractors.
 */

export const SYMBOL_FAMILIES = {
  star: [
    { char: '★', name: 'Filled Star' },
    { char: '☆', name: 'Outline Star' },
    { char: '✦', name: 'Four-Pointed Star' },
    { char: '✧', name: 'Outline Four-Pointed Star' },
    { char: '✶', name: 'Six-Pointed Star' },
    { char: '✴', name: 'Eight-Pointed Star' },
  ],
  diamond: [
    { char: '◆', name: 'Filled Diamond' },
    { char: '◇', name: 'Outline Diamond' },
    { char: '◈', name: 'Nested Diamond' },
    { char: '❖', name: 'Four-Diamond Cluster' },
  ],
  circle: [
    { char: '●', name: 'Filled Circle' },
    { char: '○', name: 'Outline Circle' },
    { char: '◎', name: 'Bullseye Circle' },
    { char: '◉', name: 'Fisheye Circle' },
  ],
  triangle: [
    { char: '▲', name: 'Filled Up Triangle' },
    { char: '△', name: 'Outline Up Triangle' },
    { char: '▼', name: 'Filled Down Triangle' },
    { char: '▽', name: 'Outline Down Triangle' },
    { char: '▶', name: 'Filled Right Triangle' },
  ],
  square: [
    { char: '■', name: 'Filled Square' },
    { char: '□', name: 'Outline Square' },
    { char: '▣', name: 'Nested Square' },
    { char: '▪', name: 'Small Filled Square' },
  ],
  cross: [
    { char: '✚', name: 'Heavy Cross' },
    { char: '✕', name: 'Diagonal Cross' },
    { char: '✖', name: 'Heavy Diagonal Cross' },
    { char: '✛', name: 'Open Center Cross' },
  ],
};

export const FAMILY_KEYS = Object.keys(SYMBOL_FAMILIES);

export function getSymbolName(char) {
  for (const key of FAMILY_KEYS) {
    const found = SYMBOL_FAMILIES[key].find((item) => item.char === char);
    if (found) return found.name;
  }
  return char;
}
