// src/lib/storage.ts
export const save = (key: string, data: any) => {
  try { localStorage.setItem(key, JSON.stringify(data)); } catch (e) { console.error(e); }
};
export const load = <T = any>(key: string): T | null => {
  try {
    const v = localStorage.getItem(key);
    return v ? (JSON.parse(v) as T) : null;
  } catch (e) { return null; }
};
export const removeKey = (key: string) => {
  try { localStorage.removeItem(key); } catch (e) {}
};
