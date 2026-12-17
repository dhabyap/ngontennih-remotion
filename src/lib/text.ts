// Helper teks: bersihkan markdown, clamp kalimat, ukur headline.
export const cleanText = (s?: string): string =>
  (s ?? '').replace(/\*{1,3}/g, '').replace(/\s+/g, ' ').trim();

export const headlineSize = (t: string): number =>
  t.length <= 14 ? 92 : t.length <= 22 ? 82 : t.length <= 32 ? 70 : 60;

export const clampSentence = (s: string, max = 140): string => {
  if (s.length <= max) return s;
  const cut = s.slice(0, max);
  const end = Math.max(cut.lastIndexOf('. '), cut.lastIndexOf('? '), cut.lastIndexOf('! '));
  return end > 40 ? cut.slice(0, end + 1) : cut.replace(/\s+\S*$/, '') + '…';
};
