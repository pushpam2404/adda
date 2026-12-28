// Each pair is a background and a text colour that stays readable on it.
const COLORS = [
  ['#2a2f86', '#ffffff'],
  ['#f0b429', '#1c1503'],
  ['#a5174c', '#ffffff'],
  ['#8fc7e8', '#0c1c28'],
  ['#a93a17', '#ffffff'],
  ['#a8c545', '#161b05'],
  ['#0b4f52', '#ffffff'],
  ['#4b1f4f', '#ffffff'],
];

export const STRIPES = COLORS.map(([background]) => background);

// The colour comes from the name, so a person looks the same everywhere without storing anything.
export function personColor(username) {
  const sum = [...username].reduce((total, letter) => total + letter.codePointAt(0), 0);
  const [background, text] = COLORS[sum % COLORS.length];
  return { bgcolor: background, color: text };
}
