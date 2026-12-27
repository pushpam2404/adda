const UNITS = [
  ['d', 86_400],
  ['h', 3600],
  ['m', 60],
];

export function timeAgo(date) {
  const seconds = (Date.now() - new Date(date)) / 1000;
  if (seconds > 7 * 86_400) {
    return new Date(date).toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
  }
  const unit = UNITS.find(([, size]) => seconds >= size);
  return unit ? `${Math.floor(seconds / unit[1])}${unit[0]}` : 'now';
}
