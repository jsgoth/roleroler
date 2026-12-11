import type { HistoryRound, RoleId } from './types';
import { ROLE_IDS } from './roles';

/** Статистика по одной роли: сколько матчей сыграно и сколько выиграно. */
export interface RoleStat {
  games: number;
  wins: number;
}

/** Сводная статистика по всем игрокам. */
export interface PlayerRoleStats {
  /** player -> role -> статистика. */
  perPlayer: Record<string, Record<RoleId, RoleStat>>;
  /** Игроки, отсортированные по числу сыгранных матчей (по убыванию). */
  players: string[];
}

export function emptyRoleStats(): Record<RoleId, RoleStat> {
  return {
    pos1: { games: 0, wins: 0 },
    pos2: { games: 0, wins: 0 },
    pos3: { games: 0, wins: 0 },
    pos4: { games: 0, wins: 0 },
    pos5: { games: 0, wins: 0 },
  };
}

/** Считает статистику по истории: учитываются только раунды с отмеченным исходом. */
export function computeStats(history: HistoryRound[]): PlayerRoleStats {
  const perPlayer: Record<string, Record<RoleId, RoleStat>> = {};

  for (const round of history) {
    if (!round.outcome) continue;
    for (const a of round.assignments) {
      if (!perPlayer[a.player]) perPlayer[a.player] = emptyRoleStats();
      perPlayer[a.player][a.role].games += 1;
      if (round.outcome === 'win') perPlayer[a.player][a.role].wins += 1;
    }
  }

  const players = Object.keys(perPlayer).sort((a, b) => {
    const diff = totalGames(perPlayer[b]) - totalGames(perPlayer[a]);
    return diff !== 0 ? diff : a.localeCompare(b);
  });

  return { perPlayer, players };
}

export function totalGames(stats: Record<RoleId, RoleStat>): number {
  return ROLE_IDS.reduce((sum, role) => sum + stats[role].games, 0);
}

export function totalWins(stats: Record<RoleId, RoleStat>): number {
  return ROLE_IDS.reduce((sum, role) => sum + stats[role].wins, 0);
}

/** Винрейт (0..1) или null, если сыгранных матчей нет. */
export function winRate(games: number, wins: number): number | null {
  return games > 0 ? wins / games : null;
}
