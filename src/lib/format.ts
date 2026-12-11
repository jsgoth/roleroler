import type { RoleId } from './types';
import { ROLE_BY_ID } from './roles';

/**
 * Текстовое представление результата для буфера обмена —
 * удобный формат для Discord / Telegram.
 */
export function formatRollResult(players: string[], assignment: RoleId[]): string {
  const lines = players.map((player, i) => {
    const role = ROLE_BY_ID[assignment[i]];
    return `• ${player} — ${role.name} (${role.short})`;
  });
  return `🎮 Dota 2 — роли на матч 🎮\n\n${lines.join('\n')}`;
}

/** Локализованное время для истории. */
export function formatTimestamp(ts: number): string {
  try {
    return new Date(ts).toLocaleString('ru-RU', {
      day: '2-digit',
      month: '2-digit',
      year: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return String(ts);
  }
}
