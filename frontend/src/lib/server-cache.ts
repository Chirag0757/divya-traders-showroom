export interface CacheEntry<T> {
  value: T;
  expiresAt: number;
  staleUntil: number;
}

const globalStore = globalThis as typeof globalThis & {
  __divyaServerApiCache?: Map<string, CacheEntry<unknown>>;
  __divyaServerApiInflight?: Map<string, Promise<unknown>>;
};

export function getServerCacheMap() {
  if (!globalStore.__divyaServerApiCache) {
    globalStore.__divyaServerApiCache = new Map();
  }
  return globalStore.__divyaServerApiCache;
}

export function getServerInflightMap() {
  if (!globalStore.__divyaServerApiInflight) {
    globalStore.__divyaServerApiInflight = new Map();
  }
  return globalStore.__divyaServerApiInflight;
}

export function clearServerApiCache() {
  getServerCacheMap().clear();
}
