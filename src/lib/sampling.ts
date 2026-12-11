import type { RoleId } from './types';
import { ROLE_IDS } from './roles';

export const PLAYER_COUNT = 5;

/**
 * Все перестановки массива (алгоритм Хипа, итеративный).
 * Для 5 элементов даёт ровно 5! = 120 перестановок.
 */
export function allPermutations(arr: number[]): number[][] {
  const results: number[][] = [];
  const n = arr.length;
  const c = new Array<number>(n).fill(0);
  results.push([...arr]);

  let i = 0;
  while (i < n) {
    if (c[i] < i) {
      if (i % 2 === 0) {
        [arr[0], arr[i]] = [arr[i], arr[0]];
      } else {
        [arr[c[i]], arr[i]] = [arr[i], arr[c[i]]];
      }
      results.push([...arr]);
      c[i] += 1;
      i = 0;
    } else {
      c[i] = 0;
      i += 1;
    }
  }
  return results;
}

/**
 * Вес перестановки — произведение весов пар (игрок i → роль perm[i]).
 * weights[i][j] — вес игрока i на роль j.
 */
export function permWeight(perm: number[], weights: number[][]): number {
  let w = 1;
  for (let i = 0; i < perm.length; i++) {
    w *= weights[i][perm[i]];
  }
  return w;
}

/**
 * Точные маргинальные вероятности по всем перестановкам S5:
 * возвращает матрицу P(игрок i получит роль j).
 * total — уже посчитанная сумма весов всех перестановок.
 */
export function computeMarginals(
  perms: number[][],
  permWeights: number[],
  total: number,
): number[][] {
  const n = perms[0]?.length ?? 0;
  const marginals: number[][] = Array.from({ length: n }, () =>
    new Array<number>(n).fill(0),
  );

  for (let k = 0; k < perms.length; k++) {
    const perm = perms[k];
    const w = permWeights[k];
    for (let i = 0; i < n; i++) {
      marginals[i][perm[i]] += w;
    }
  }

  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      marginals[i][j] /= total;
    }
  }
  return marginals;
}

/**
 * Маргинальные вероятности для произвольной матрицы весов
 * (используется в таблице «Матрица весов»).
 */
export function computeMarginalProbabilities(weights: number[][]): number[][] {
  const perms = allPermutations([0, 1, 2, 3, 4]);
  const permWeights = perms.map((p) => permWeight(p, weights));
  const total = permWeights.reduce((s, w) => s + w, 0);

  if (total <= 0 || !Number.isFinite(total)) {
    // Вырожденный случай (все веса нулевые) — равномерное распределение.
    return weights.map((row) => row.map(() => 1 / Math.max(row.length, 1)));
  }
  return computeMarginals(perms, permWeights, total);
}

export interface SamplingResult {
  /** Роль для каждого игрока (индексы соответствуют входной матрице весов). */
  assignment: RoleId[];
  /** Вероятность именно этой перестановки (0..1). */
  probability: number;
  /** Маргинальные вероятности P(игрок i → роль j). */
  marginals: number[][];
}

/**
 * Точное взвешенное сэмплирование перестановки из S5.
 *
 * Каждая из 120 перестановок имеет вес = произведению весов своих пар.
 * Выбираем перестановку с вероятностью, пропорциональной её весу, —
 * это даёт честное распределение без перекоса порядка очереди и всегда
 * 5 уникальных ролей.
 */
export function sampleAssignment(weights: number[][]): SamplingResult {
  const perms = allPermutations([0, 1, 2, 3, 4]);
  const permWeights = perms.map((p) => permWeight(p, weights));
  const total = permWeights.reduce((s, w) => s + w, 0);

  // Вырожденный случай: все веса нулевые — сэмплируем равномерно.
  if (total <= 0 || !Number.isFinite(total)) {
    const idx = Math.floor(Math.random() * perms.length);
    const uniform = 1 / perms.length;
    const marginals = weights.map((row) => row.map(() => 1 / Math.max(row.length, 1)));
    return {
      assignment: perms[idx].map((j) => ROLE_IDS[j]),
      probability: uniform,
      marginals,
    };
  }

  let r = Math.random() * total;
  let chosen = perms[perms.length - 1];
  let chosenWeight = permWeights[perms.length - 1];

  for (let k = 0; k < perms.length; k++) {
    const w = permWeights[k];
    if (r < w) {
      chosen = perms[k];
      chosenWeight = w;
      break;
    }
    r -= w;
  }

  return {
    assignment: chosen.map((j) => ROLE_IDS[j]),
    probability: chosenWeight / total,
    marginals: computeMarginals(perms, permWeights, total),
  };
}

/** Случайная перестановка ролей — для анимации перебора перед фиксацией. */
export function randomPermutation(): RoleId[] {
  const idx = [0, 1, 2, 3, 4];
  for (let i = idx.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [idx[i], idx[j]] = [idx[j], idx[i]];
  }
  return idx.map((i) => ROLE_IDS[i]);
}
