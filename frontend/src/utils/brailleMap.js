export const BRAILLE_ALPHABET = [
  { char: 'A', dots: [1], unicode: '⠁' },
  { char: 'B', dots: [1, 2], unicode: '⠃' },
  { char: 'C', dots: [1, 4], unicode: '⠉' },
  { char: 'D', dots: [1, 4, 5], unicode: '⠙' },
  { char: 'E', dots: [1, 5], unicode: '⠑' },
  { char: 'F', dots: [1, 2, 4], unicode: '⠋' },
  { char: 'G', dots: [1, 2, 4, 5], unicode: '⠛' },
  { char: 'H', dots: [1, 2, 5], unicode: '⠓' },
  { char: 'I', dots: [2, 4], unicode: '⠊' },
  { char: 'J', dots: [2, 4, 5], unicode: '⠚' },
  { char: 'K', dots: [1, 3], unicode: '⠅' },
  { char: 'L', dots: [1, 2, 3], unicode: '⠇' },
  { char: 'M', dots: [1, 3, 4], unicode: '⠍' },
  { char: 'N', dots: [1, 3, 4, 5], unicode: '⠝' },
  { char: 'O', dots: [1, 3, 5], unicode: '⠕' },
  { char: 'P', dots: [1, 2, 3, 4], unicode: '⠏' },
  { char: 'Q', dots: [1, 2, 3, 4, 5], unicode: '⠟' },
  { char: 'R', dots: [1, 2, 3, 5], unicode: '⠗' },
  { char: 'S', dots: [2, 3, 4], unicode: '⠎' },
  { char: 'T', dots: [2, 3, 4, 5], unicode: '⠞' },
  { char: 'U', dots: [1, 3, 6], unicode: '⠥' },
  { char: 'V', dots: [1, 2, 3, 6], unicode: '⠧' },
  { char: 'W', dots: [2, 4, 5, 6], unicode: '⠺' },
  { char: 'X', dots: [1, 3, 4, 6], unicode: '⠭' },
  { char: 'Y', dots: [1, 3, 4, 5, 6], unicode: '⠽' },
  { char: 'Z', dots: [1, 3, 5, 6], unicode: '⠵' },
];

export const BRAILLE_WORDS = [
  { word: 'HELP', meaning: 'Request immediate assistance' },
  { word: 'PAIN', meaning: 'Indicate physical discomfort' },
  { word: 'WATER', meaning: 'Ask for drinking water' },
  { word: 'DOCTOR', meaning: 'Request to speak with a clinician' },
  { word: 'SAFE', meaning: 'Confirm comfort or safety' },
];

export const SIX_DOT_KEY_HINTS = [
  { dot: 1, key: 'F', position: 'Top Left' },
  { dot: 2, key: 'D', position: 'Middle Left' },
  { dot: 3, key: 'S', position: 'Bottom Left' },
  { dot: 4, key: 'J', position: 'Top Right' },
  { dot: 5, key: 'K', position: 'Middle Right' },
  { dot: 6, key: 'L', position: 'Bottom Right' },
];

export function dotsToBrailleUnicode(dots) {
  const bitOffsets = { 1: 0, 2: 1, 3: 2, 4: 3, 5: 4, 6: 5 };
  const mask = dots.reduce((acc, d) => acc | (1 << bitOffsets[d]), 0);
  return String.fromCharCode(0x2800 + mask);
}

export function decodeDotsToLetter(dots) {
  const sorted = [...dots].sort((a, b) => a - b).join(',');
  const match = BRAILLE_ALPHABET.find((item) => item.dots.join(',') === sorted);
  return match ? match.char : null;
}

export function formatDotsLabel(dots) {
  if (!dots || dots.length === 0) return 'No dots raised';
  return `Dots ${[...dots].sort((a, b) => a - b).join(', ')}`;
}
