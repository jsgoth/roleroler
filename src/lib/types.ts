/**
 * Доменные типы приложения.
 * Всё чистое и сериализуемое — используется и в UI, и в localStorage, и в тестах.
 */

export type RoleId = 'pos1' | 'pos2' | 'pos3' | 'pos4' | 'pos5';

export interface Role {
  id: RoleId;
  /** Полное русское название роли. */
  name: string;
  /** Короткое обозначение позиции, например "Pos 1". */
  short: string;
  /** Однострочное описание роли для подсказок. */
  description: string;
  /** Цвет-акцент роли (hex). */
  color: string;
}

/** Назначение конкретного игрока на конкретную роль. */
export interface Assignment {
  player: string;
  role: RoleId;
}

/** Исход матча. */
export type GameOutcome = 'win' | 'loss';

/** Один сохранённый раунд (ролл). */
export interface HistoryRound {
  /** Порядковый номер раунда, уникален и монотонно растёт. */
  round: number;
  /** Время ролла (ms epoch). */
  timestamp: number;
  assignments: Assignment[];
  /** Исход матча, если игрок его отметил. */
  outcome?: GameOutcome;
}

export type DecayMode = 'linear' | 'exponential';
export type HistoryMode = 'all' | 'lastN';

/** Настройки расчёта весов. */
export interface WeightSettings {
  /** Коэффициент затухания, [0, 1]. */
  decay: number;
  /**
   * Формула затухания:
   *  - linear:      1 / (1 + decay * count)
   *  - exponential: decay ^ count
   */
  decayMode: DecayMode;
  /** Учитывать всю историю или только последние N роллов. */
  historyMode: HistoryMode;
  /** Сколько последних роллов учитывать при historyMode === 'lastN'. */
  lastN: number;
  /** Включить лёгкое восстановление веса ролей, которые давно не выпадали. */
  recoveryEnabled: boolean;
  /** Коэффициент восстановления (прибавка за каждый "простой" раунд, кап 10). */
  recovery: number;
}

/** Сохранённый пресет состава пати. */
export interface PartyPreset {
  id: string;
  name: string;
  players: string[];
  createdAt: number;
}

/** Итог одного ролла, показывается в карточках результата. */
export interface RollResult {
  round: number;
  timestamp: number;
  /** Никнеймы игроков (в том же порядке, что и индексы assignment/weights). */
  players: string[];
  /** Роль для каждого игрока: assignment[i] — роль игрока players[i]. */
  assignment: RoleId[];
  /** Вероятность именно этой перестановки (0..1). */
  probability: number;
  /** Маргинальные вероятности: marginals[i][j] = P(игрок i получит роль j). */
  marginals: number[][];
  /** Счётчики выпадений ролей ДО этого ролла: counts[i][j]. */
  counts: number[][];
  /** Веса, использованные при сэмплировании: weights[i][j]. */
  weights: number[][];
}
