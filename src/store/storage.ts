import { createJSONStorage, type StateStorage } from 'zustand/middleware';

const memory = new Map<string, string>();

/** localStorage on web; where it is missing or blocked, progress simply lasts for the session. */
const fallback: StateStorage = {
  getItem: (key) => memory.get(key) ?? null,
  setItem: (key, value) => void memory.set(key, value),
  removeItem: (key) => void memory.delete(key),
};

const pick = (): StateStorage => {
  try {
    const local = (globalThis as { localStorage?: StateStorage }).localStorage;
    if (local) {
      local.getItem('midnight-snack:probe');
      return local;
    }
  } catch {
    // blocked (private mode, sandboxed frame)
  }
  return fallback;
};

export const persistStorage = createJSONStorage(pick);
