const TWEMOJI_CDN =
  'https://cdn.jsdelivr.net/gh/twitter/twemoji@14.0.2/assets/72x72';

/** Twemoji CDN URL for an emoji grapheme (used as an iOS-simulator fallback). */
export function emojiToImageUrl(emoji: string): string {
  const codePoints = [...emoji]
    .map((char) => char.codePointAt(0)!.toString(16))
    .filter((cp) => cp !== 'fe0f' && cp !== '200d');
  return `${TWEMOJI_CDN}/${codePoints.join('-')}.png`;
}
