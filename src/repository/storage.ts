import type { LibraryData } from './types';

const STORAGE_KEY = 'library-loan-app/data';

export function loadData(): LibraryData | undefined {
  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (raw === null) {
    return undefined;
  }
  try {
    return JSON.parse(raw) as LibraryData;
  } catch {
    return undefined;
  }
}

export function saveData(data: LibraryData): void {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

export function clearData(): void {
  window.localStorage.removeItem(STORAGE_KEY);
}
