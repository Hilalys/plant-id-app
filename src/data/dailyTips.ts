/**
 * Daily care tips for Home, in our own words. Care advice only: no medical,
 * edibility or safety claims.
 */
export const dailyTips: readonly string[] = [
  'Most houseplants would rather dry out a little than sit in wet soil. Check the top few centimeters with a finger before you water.',
  'Turn your pots a quarter turn every week or two, so plants grow evenly instead of leaning toward the window.',
  'Dust on leaves blocks light. Wipe large leaves gently with a damp cloth now and then.',
  'Pots without drainage holes are the most common cause of rotting roots. Use a pot with holes, or a plastic pot inside the decorative one.',
  'Plants need less water in winter, when days are short and growth slows down.',
  'Yellow lower leaves often mean too much water; crispy brown edges often mean too little or very dry air.',
  'Room-temperature water is gentler on roots than water straight from a cold tap.',
];

/** The same tip all day, a different one each day. */
export function tipForDate(date: Date, tips: readonly string[] = dailyTips): string {
  const start = new Date(date.getFullYear(), 0, 0);
  const dayOfYear = Math.floor((date.getTime() - start.getTime()) / 86_400_000);
  return tips[dayOfYear % tips.length] ?? '';
}
