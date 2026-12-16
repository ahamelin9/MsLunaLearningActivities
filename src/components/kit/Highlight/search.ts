// What a search box's words find (DES-38), beside Highlight, which marks them.

/** The words typed in a search box, lowercased, each one to find. */
export const searchWords = (query: string): string[] =>
  query.toLowerCase().split(/\s+/).map(w => w.trim()).filter(Boolean);

/** Whether every word searched for is somewhere in the text. */
export const holdsAll = (text: string, words: readonly string[]): boolean => {
  const lower = text.toLowerCase();
  return words.every(w => lower.includes(w));
};
