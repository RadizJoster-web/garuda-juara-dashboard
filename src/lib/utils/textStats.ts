export function getTextStats(content: string) {
  const plainText = content.replace(/<[^>]*>/g, " ").replace(/&nbsp;/gi, " ");
  const normalized = plainText.replace(/\s+/g, " ").trim();
  const words = normalized ? normalized.split(" ").length : 0;
  const characters = normalized.length;

  return {
    words,
    characters,
    readingTimeMinutes: words === 0 ? 0 : Math.max(1, Math.ceil(words / 200)),
  };
}
