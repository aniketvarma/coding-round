import type { Language } from '../api/types';

// What's typed on a problem lasts as long as the tab, so a refresh or a trip through Google's sign-in keeps it.
// The usual language lasts across visits.
const WORK_PREFIX = 'mock-interview:work:';
const RETURN_TO_KEY = 'mock-interview:return-to';
const LANGUAGE_KEY = 'mock-interview:language';

const LANGUAGES: readonly string[] = ['javascript', 'python'];

function isLanguage(value: unknown): value is Language {
  return typeof value === 'string' && LANGUAGES.includes(value);
}

// Storage can be disabled, full, or hold something an older version wrote. None of that may break a page,
// so every access goes through these and gives up quietly.
function storage(kind: 'local' | 'session'): Storage | null {
  try {
    return kind === 'local' ? window.localStorage : window.sessionStorage;
  } catch {
    return null;
  }
}

function read(kind: 'local' | 'session', key: string): unknown {
  try {
    const raw = storage(kind)?.getItem(key);
    return raw === null || raw === undefined ? null : JSON.parse(raw);
  } catch {
    return null;
  }
}

function write(kind: 'local' | 'session', key: string, value: unknown): void {
  try {
    storage(kind)?.setItem(key, JSON.stringify(value));
  } catch {
    // Not saving is better than failing to type.
  }
}

export type SavedWork = {
  language: Language;
  code: Partial<Record<Language, string>>;
};

export function readSavedWork(slug: string): SavedWork | null {
  const saved = read('session', WORK_PREFIX + slug);
  if (typeof saved !== 'object' || saved === null) {
    return null;
  }
  const { language, code } = saved as { language?: unknown; code?: unknown };
  if (!isLanguage(language) || typeof code !== 'object' || code === null) {
    return null;
  }
  const valid: Partial<Record<Language, string>> = {};
  for (const [key, value] of Object.entries(code)) {
    if (isLanguage(key) && typeof value === 'string') {
      valid[key] = value;
    }
  }
  return { language, code: valid };
}

export function saveWork(slug: string, work: SavedWork): void {
  write('session', WORK_PREFIX + slug, work);
}

export function readUsualLanguage(): Language | null {
  const language = read('local', LANGUAGE_KEY);
  return isLanguage(language) ? language : null;
}

export function saveUsualLanguage(language: Language): void {
  write('local', LANGUAGE_KEY, language);
}

export function rememberReturnPath(path: string): void {
  write('session', RETURN_TO_KEY, path);
}

// Only a path on this site. Anything else, such as https://… or //evil.example, could send someone to
// another site straight after they sign in.
export function isSafeReturnPath(path: unknown): path is string {
  return (
    typeof path === 'string' &&
    path.startsWith('/') &&
    !path.startsWith('//') &&
    !path.startsWith('/\\')
  );
}

// Read once: it's removed as it's returned.
export function takeReturnPath(): string | null {
  const path = read('session', RETURN_TO_KEY);
  try {
    storage('session')?.removeItem(RETURN_TO_KEY);
  } catch {
    // Nothing to clean up.
  }
  return isSafeReturnPath(path) ? path : null;
}
