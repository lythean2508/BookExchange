import { STORAGE_KEYS } from '../constants/storage.ts';

export const createTokenStorage = (persistent: Storage, session: Storage) => {
  const read = (key: string) => session.getItem(key) ?? persistent.getItem(key);
  const clearTokens = () => {
    for (const storage of [persistent, session])
      for (const key of Object.values(STORAGE_KEYS)) storage.removeItem(key);
  };
  return {
    getAccessToken: () => read(STORAGE_KEYS.ACCESS_TOKEN),
    getRefreshToken: () => read(STORAGE_KEYS.REFRESH_TOKEN),
    setAccessToken: (token: string, rememberMe?: boolean) => {
      const remember = rememberMe ?? !session.getItem(STORAGE_KEYS.ACCESS_TOKEN);
      clearTokens();
      (remember ? persistent : session).setItem(STORAGE_KEYS.ACCESS_TOKEN, token);
    },
    setRefreshToken: (token: string) => {
      (session.getItem(STORAGE_KEYS.ACCESS_TOKEN) ? session : persistent).setItem(STORAGE_KEYS.REFRESH_TOKEN, token);
    },
    setUser: (user: unknown) => {
      (session.getItem(STORAGE_KEYS.ACCESS_TOKEN) ? session : persistent).setItem(STORAGE_KEYS.USER, JSON.stringify(user));
    },
    clearTokens,
  };
};

// Access browser storage lazily; importing this module never reads a token.
const stores = () => createTokenStorage(localStorage, sessionStorage);
export const tokenStorage = {
  getAccessToken: () => { try { return stores().getAccessToken(); } catch { return null; } },
  getRefreshToken: () => { try { return stores().getRefreshToken(); } catch { return null; } },
  setAccessToken: (token: string, rememberMe?: boolean) => stores().setAccessToken(token, rememberMe),
  setRefreshToken: (token: string) => stores().setRefreshToken(token),
  setUser: (user: unknown) => stores().setUser(user),
  clearTokens: () => { try { stores().clearTokens(); } catch { /* Browser storage may be blocked. */ } },
};
