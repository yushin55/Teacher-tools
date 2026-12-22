// Text extraction often returns the numerator and denominator as separate
// glyphs. Match similarly sized digits on the same vertical axis, top first.
export function pageText(items) {
  const words = items.map((item) => item.str?.trim() || '');
  const numbers = [];
  items.forEach(({ transform, height, width }, i) => {
    if (!transform || !height || !/^\d{1,2}$/.test(words[i])) return;
    numbers.push({ i, height, x: transform[4] + width / 2, y: transform[5] });
  });
  numbers.sort((a, b) => b.y - a.y);
  for (let i = 0; i < numbers.length; i++) {
    const top = numbers[i];
    if (!words[top.i]) continue;
    for (let j = i + 1; j < numbers.length; j++) {
      const bottom = numbers[j];
      const gap = (top.y - bottom.y) / top.height;
      if (gap > 1.65) break;
      if (gap < 0.8 || !words[bottom.i] || Math.abs(top.x - bottom.x) > top.height * 0.2 ||
          Math.abs(top.height - bottom.height) > top.height * 0.15) continue;
      if (+words[top.i] <= +words[bottom.i] && +words[bottom.i] <= 12 && +words[bottom.i] >= 2) {
        words[top.i] += '/' + words[bottom.i];
        words[bottom.i] = '';
      }
      break;
    }
  }
  return words.join(' ');
}
