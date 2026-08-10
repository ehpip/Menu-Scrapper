import { Store, ImportHistory } from '@/types/menu';

const STORE_KEY = 'gofood_scraper_store_v1';
const HISTORY_KEY = 'gofood_scraper_history_v1';

export function saveStoreToLocal(store: Store | null): void {
  if (typeof window === 'undefined') return;
  try {
    if (!store) {
      localStorage.removeItem(STORE_KEY);
    } else {
      localStorage.setItem(STORE_KEY, JSON.stringify(store));
    }
  } catch (err) {
    console.error('Failed to save store to localStorage', err);
  }
}

export function loadStoreFromLocal(): Store | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as Store;
  } catch (err) {
    console.error('Failed to load store from localStorage', err);
    return null;
  }
}

export function saveHistoryToLocal(history: ImportHistory[]): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
  } catch (err) {
    console.error('Failed to save history to localStorage', err);
  }
}

export function loadHistoryFromLocal(): ImportHistory[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as ImportHistory[];
  } catch (err) {
    console.error('Failed to load history from localStorage', err);
    return [];
  }
}

export function addHistoryEntry(entry: ImportHistory): ImportHistory[] {
  const current = loadHistoryFromLocal();
  // Filter out any previous entry with exact same sourceUrl or id if duplicate
  const filtered = current.filter((h) => h.id !== entry.id && h.sourceUrl !== entry.sourceUrl);
  const updated = [entry, ...filtered].slice(0, 20); // Keep last 20
  saveHistoryToLocal(updated);
  return updated;
}
