import { createSeedData } from '../data/seedData';
import { DmsState, UserAccount } from '../types/dms';

const STATE_KEY = 'vvitu_dms_state_v1';
const SESSION_KEY = 'vvitu_dms_session_v1';
const THEME_KEY = 'vvitu_dms_theme_v1';

export type ThemeMode = 'light' | 'dark';

export function loadDmsState(): DmsState {
  try {
    const raw = window.localStorage.getItem(STATE_KEY);
    if (!raw) {
      const seed = createSeedData();
      window.localStorage.setItem(STATE_KEY, JSON.stringify(seed));
      return seed;
    }
    const parsed = JSON.parse(raw) as DmsState;
    if (!parsed || !Array.isArray(parsed.students) || !Array.isArray(parsed.accounts)) {
      const seed = createSeedData();
      window.localStorage.setItem(STATE_KEY, JSON.stringify(seed));
      return seed;
    }
    return parsed;
  } catch {
    return createSeedData();
  }
}

export function saveDmsState(state: DmsState): void {
  try {
    window.localStorage.setItem(STATE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors in restricted sandboxes
  }
}

export function resetDmsState(): DmsState {
  const seed = createSeedData();
  saveDmsState(seed);
  return seed;
}

export function loadSessionUserId(): string | null {
  try {
    return window.localStorage.getItem(SESSION_KEY);
  } catch {
    return null;
  }
}

export function saveSessionUserId(account: UserAccount | null): void {
  try {
    if (account) {
      window.localStorage.setItem(SESSION_KEY, account.id);
    } else {
      window.localStorage.removeItem(SESSION_KEY);
    }
  } catch {
    // Ignore
  }
}

export function loadThemeMode(): ThemeMode {
  try {
    const saved = window.localStorage.getItem(THEME_KEY);
    if (saved === 'dark' || saved === 'light') return saved;
  } catch {
    // Ignore
  }
  return 'light';
}

export function saveThemeMode(theme: ThemeMode): void {
  try {
    window.localStorage.setItem(THEME_KEY, theme);
  } catch {
    // Ignore
  }
}
