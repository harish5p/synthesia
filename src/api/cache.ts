/**
 * Simple audio buffer cache to avoid redundant API calls
 */

const cache = new Map<string, AudioBuffer>();

function hashKey(text: string): string {
  let hash = 0;
  for (let i = 0; i < text.length; i++) {
    const char = text.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash |= 0;
  }
  return `audio_${hash}`;
}

export function getCached(key: string): AudioBuffer | null {
  return cache.get(hashKey(key)) || null;
}

export function setCache(key: string, buffer: AudioBuffer): void {
  cache.set(hashKey(key), buffer);
  
  // Evict oldest entries if cache grows too large (keep last 20)
  if (cache.size > 20) {
    const firstKey = cache.keys().next().value;
    if (firstKey) cache.delete(firstKey);
  }
}

export function clearCache(): void {
  cache.clear();
}
