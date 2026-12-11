import type { HistoryRound, RoleId, WeightSettings } from './types';
import { ROLE_IDS } from './roles';

/** Базовый вес пары (игрок, роль) без учёта истории. */
export const BASE_WEIGHT = 1;

export function emptyRoleCounts(): Record<RoleId, number> {
  return { pos1: 0, pos2: 0, pos3: 0, pos4: 0, pos5: 0 };
}

/** Сколько последних раундов учитывать согласно настройкам. */
export function consideredRounds(
  history: HistoryRound[],
  settings: WeightSettings,
): HistoryRound[] {
  if (settings.historyMode === 'lastN') {
    const n = Math.max(0, Math.floor(settings.lastN));
    return history.slice(-n);
  }
  return history;
}

/**
 * Счётчики выпадений каждой роли для каждого игрока
 * на основе учитываемого окна истории.
 */
export function roleCountsForPlayers(
  players: string[],
  history: HistoryRound[],
  settings: WeightSettings,
): Record<string, Record<RoleId, number>> {
  const counts: Record<string, Record<RoleId, number>> = {};
  for (const p of players) counts[p] = emptyRoleCounts();

  for (const round of consideredRounds(history, settings)) {
    for (const a of round.assignments) {
      if (counts[a.player]) counts[a.player][a.role] += 1;
    }
  }
  return counts;
}

/**
 * "Давность" роли: сколько раундов в учитываемом окне прошло с момента,
 * когда игрок в последний раз играл эту роль. Если роль не выпадала ни разу —
 * значение равно длине окна (максимальная давность).
 */
export function roleStalenessForPlayers(
  players: string[],
  history: HistoryRound[],
  settings: WeightSettings,
): Record<string, Record<RoleId, number>> {
  const rounds = consideredRounds(history, settings);
  const N = rounds.length;

  const lastSeen: Record<string, Record<RoleId, number>> = {};
  for (const p of players) {
    lastSeen[p] = { pos1: -1, pos2: -1, pos3: -1, pos4: -1, pos5: -1 };
  }

  rounds.forEach((round, idx) => {
    for (const a of round.assignments) {
      if (lastSeen[a.player]) lastSeen[a.player][a.role] = idx;
    }
  });

  const staleness: Record<string, Record<RoleId, number>> = {};
  for (const p of players) {
    staleness[p] = emptyRoleCounts();
    for (const role of ROLE_IDS) {
      const last = lastSeen[p][role];
      staleness[p][role] = last === -1 ? N : N - 1 - last;
    }
  }
  return staleness;
}

/**
 * Вес одной пары (игрок, роль).
 *
 * Затухание: чем чаще роль выпадала (count), тем меньше вес.
 * Восстановление: чем дольше роль не выпадала (staleRounds), тем выше шанс
 * (лёгкая прибавка, кап 10 раундов).
 */
export function roleWeight(
  count: number,
  staleRounds: number,
  settings: WeightSettings,
): number {
  const decay = settings.decay;
  let weight =
    settings.decayMode === 'linear'
      ? BASE_WEIGHT / (1 + decay * count)
      : Math.pow(decay, count);

  if (settings.recoveryEnabled && settings.recovery > 0 && staleRounds > 0) {
    const stale = Math.min(staleRounds, 10);
    weight *= 1 + stale * settings.recovery;
  }

  return weight;
}

export interface ComputedWeights {
  /** weights[i][j] — вес игрока i на роль j. */
  weights: number[][];
  /** counts[i][j] — сколько раз роль j выпадала игроку i. */
  counts: number[][];
  /** stale[i][j] — давность роли j для игрока i. */
  stale: number[][];
}

/**
 * Полный расчёт матрицы весов 5×5 по составу, истории и настройкам.
 * Порядок игроков сохраняется, индексы ролей — по ROLE_IDS.
 */
export function computeWeights(
  players: string[],
  history: HistoryRound[],
  settings: WeightSettings,
): ComputedWeights {
  const countsMap = roleCountsForPlayers(players, history, settings);
  const staleMap = roleStalenessForPlayers(players, history, settings);

  const weights = players.map((p) =>
    ROLE_IDS.map((role) => roleWeight(countsMap[p][role], staleMap[p][role], settings)),
  );
  const counts = players.map((p) => ROLE_IDS.map((role) => countsMap[p][role]));
  const stale = players.map((p) => ROLE_IDS.map((role) => staleMap[p][role]));

  return { weights, counts, stale };
}
