/**
 * Lightweight client-side stale-while-revalidate cache for public catalog data.
 * Never store private user, auth, cart, or order records here.
 */

interface CacheEntry<T> {
  data: T;
  timestamp: number;
}

const memoryCache = new Map<string, CacheEntry<unknown>>();
const DEFAULT_STALE_TIME_MS = 5 * 60 * 1000; // 5 minutes

export function getCachedQuery<T>(
  key: string,
  staleTimeMs: number = DEFAULT_STALE_TIME_MS
): T | null {
  const now = Date.now();
  const inMem = memoryCache.get(key) as CacheEntry<T> | undefined;
  if (inMem && now - inMem.timestamp < staleTimeMs) {
    return inMem.data;
  }

  try {
    const raw = window.sessionStorage.getItem(`tpx_cache_${key}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CacheEntry<T>;
    if (now - parsed.timestamp < staleTimeMs) {
      memoryCache.set(key, parsed);
      return parsed.data;
    }
    window.sessionStorage.removeItem(`tpx_cache_${key}`);
  } catch {
    // Ignore storage errors
  }

  return null;
}

export function setCachedQuery<T>(key: string, data: T): void {
  const entry: CacheEntry<T> = { data, timestamp: Date.now() };
  memoryCache.set(key, entry);
  try {
    window.sessionStorage.setItem(`tpx_cache_${key}`, JSON.stringify(entry));
  } catch {
    // Ignore quota errors
  }
}

export function invalidateQueryCache(prefix?: string): void {
  if (!prefix) {
    memoryCache.clear();
  } else {
    for (const key of memoryCache.keys()) {
      if (key.startsWith(prefix)) memoryCache.delete(key);
    }
  }
  try {
    for (let i = window.sessionStorage.length - 1; i >= 0; i--) {
      const k = window.sessionStorage.key(i);
      if (k && k.startsWith(`tpx_cache_${prefix ?? ''}`)) {
        window.sessionStorage.removeItem(k);
      }
    }
  } catch {
    // Ignore storage errors
  }
}
