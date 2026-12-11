import type { HistoryRound, PartyPreset, WeightSettings } from './types';

const PREFIX = 'roleroler:';

const KEYS = {
  players: `${PREFIX}players`,
  history: `${PREFIX}history`,
  settings: `${PREFIX}settings`,
  presets: `${PREFIX}presets`,
} as const;

export const DEFAULT_PLAYERS: string[] = ['', '', '', '', ''];

export const DEFAULT_SETTINGS: WeightSettings = {
  decay: 0.65,
  decayMode: 'exponential',
  historyMode: 'all',
  lastN: 10,
  recoveryEnabled: false,
  recovery: 0.05,
};

function readJSON<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (raw == null) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJSON(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // localStorage может быть недоступен (приватный режим / SSR) — молча игнорируем.
  }
}

export function loadPlayers(): string[] {
  const players = readJSON<string[]>(KEYS.players, DEFAULT_PLAYERS);
  return Array.isArray(players) && players.length === 5
    ? players.map((p) => (typeof p === 'string' ? p : ''))
    : [...DEFAULT_PLAYERS];
}

export function savePlayers(players: string[]): void {
  writeJSON(KEYS.players, players.slice(0, 5));
}

export function loadHistory(): HistoryRound[] {
  const history = readJSON<HistoryRound[]>(KEYS.history, []);
  return Array.isArray(history) ? history : [];
}

export function saveHistory(history: HistoryRound[]): void {
  writeJSON(KEYS.history, history);
}

export function loadSettings(): WeightSettings {
  const raw = readJSON<Partial<WeightSettings>>(KEYS.settings, {});
  return { ...DEFAULT_SETTINGS, ...raw };
}

export function saveSettings(settings: WeightSettings): void {
  writeJSON(KEYS.settings, settings);
}

export function loadPresets(): PartyPreset[] {
  const presets = readJSON<PartyPreset[]>(KEYS.presets, []);
  return Array.isArray(presets) ? presets : [];
}

export function savePresets(presets: PartyPreset[]): void {
  writeJSON(KEYS.presets, presets);
}

/** Номер следующего раунда — максимум существующих + 1. */
export function nextRoundNumber(history: HistoryRound[]): number {
  return history.reduce((m, r) => Math.max(m, r.round), 0) + 1;
}

/** Полная очистка хранилища приложения. */
export function clearAll(): void {
  for (const key of Object.values(KEYS)) {
    try {
      localStorage.removeItem(key);
    } catch {
      // ignore
    }
  }
}
