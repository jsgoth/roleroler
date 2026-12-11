import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type {
  GameOutcome,
  HistoryRound,
  PartyPreset,
  RoleId,
  RollResult,
  WeightSettings,
} from '@/lib/types';
import { computeWeights } from '@/lib/weights';
import { computeMarginalProbabilities, randomPermutation, sampleAssignment } from '@/lib/sampling';
import { computeStats, type PlayerRoleStats } from '@/lib/stats';
import {
  DEFAULT_PLAYERS,
  DEFAULT_SETTINGS,
  clearAll,
  loadHistory,
  loadPlayers,
  loadPresets,
  loadSettings,
  nextRoundNumber,
  saveHistory,
  savePlayers,
  savePresets,
  saveSettings,
} from '@/lib/storage';

const EXAMPLE_PLAYERS = ['Tinker', 'Pudge', 'Axe', 'Rubick', 'Dazzle'];

export interface MatrixData {
  players: string[];
  weights: number[][];
  counts: number[][];
  marginals: number[][];
}

export interface RolerStore {
  players: string[];
  history: HistoryRound[];
  settings: WeightSettings;
  presets: PartyPreset[];
  result: RollResult | null;
  rolling: boolean;
  preview: RoleId[] | null;
  playersValid: boolean;
  validationMessage: string | null;
  matrix: MatrixData | null;
  stats: PlayerRoleStats;
  currentOutcome: GameOutcome | null;
  setPlayer: (index: number, value: string) => void;
  updateSettings: (patch: Partial<WeightSettings>) => void;
  roll: () => void;
  recordOutcome: (outcome: GameOutcome) => void;
  rollback: () => void;
  resetHistory: () => void;
  resetAll: () => void;
  savePreset: (name: string) => boolean;
  applyPreset: (preset: PartyPreset) => void;
  deletePreset: (id: string) => void;
  quickFill: () => void;
}

function uid(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID();
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

export function useRoler(): RolerStore {
  const [players, setPlayers] = useState<string[]>(() => loadPlayers());
  const [history, setHistory] = useState<HistoryRound[]>(() => loadHistory());
  const [settings, setSettings] = useState<WeightSettings>(() => loadSettings());
  const [presets, setPresets] = useState<PartyPreset[]>(() => loadPresets());

  const [result, setResult] = useState<RollResult | null>(null);
  const [rolling, setRolling] = useState(false);
  const [preview, setPreview] = useState<RoleId[] | null>(null);

  const intervalRef = useRef<number | null>(null);

  useEffect(() => savePlayers(players), [players]);
  useEffect(() => saveHistory(history), [history]);
  useEffect(() => saveSettings(settings), [settings]);
  useEffect(() => savePresets(presets), [presets]);

  useEffect(() => {
    return () => {
      if (intervalRef.current !== null) window.clearInterval(intervalRef.current);
    };
  }, []);

  const playersValid = useMemo(() => {
    const trimmed = players.map((p) => p.trim());
    return trimmed.every((p) => p.length > 0) && new Set(trimmed).size === trimmed.length;
  }, [players]);

  const validationMessage = useMemo(() => {
    const trimmed = players.map((p) => p.trim());
    if (trimmed.some((p) => p.length === 0)) return 'Заполните все 5 никнеймов.';
    if (new Set(trimmed).size !== trimmed.length) return 'Никнеймы должны быть уникальными.';
    return null;
  }, [players]);

  const matrix = useMemo<MatrixData | null>(() => {
    const trimmed = players.map((p) => p.trim());
    if (trimmed.some((p) => !p) || new Set(trimmed).size !== trimmed.length) return null;
    const { weights, counts } = computeWeights(trimmed, history, settings);
    const marginals = computeMarginalProbabilities(weights);
    return { players: trimmed, weights, counts, marginals };
  }, [players, history, settings]);

  const stats = useMemo(() => computeStats(history), [history]);

  const currentOutcome = useMemo<GameOutcome | null>(() => {
    if (!result) return null;
    return history.find((r) => r.round === result.round)?.outcome ?? null;
  }, [history, result]);

  const setPlayer = useCallback((index: number, value: string) => {
    setPlayers((prev) => prev.map((p, i) => (i === index ? value : p)));
  }, []);

  const updateSettings = useCallback((patch: Partial<WeightSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  const roll = useCallback(() => {
    const trimmed = players.map((p) => p.trim());
    if (trimmed.some((p) => !p)) return;
    if (new Set(trimmed).size !== trimmed.length) return;
    if (rolling) return;

    const { weights, counts } = computeWeights(trimmed, history, settings);
    const { assignment, probability, marginals } = sampleAssignment(weights);
    const round = nextRoundNumber(history);

    setRolling(true);
    setResult(null);
    setPreview(randomPermutation());

    let ticks = 0;
    if (intervalRef.current !== null) window.clearInterval(intervalRef.current);
    intervalRef.current = window.setInterval(() => {
      setPreview(randomPermutation());
      ticks += 1;
      if (ticks >= 12) {
        if (intervalRef.current !== null) window.clearInterval(intervalRef.current);
        intervalRef.current = null;
        setRolling(false);
        setPreview(null);
        setResult({
          round,
          timestamp: Date.now(),
          players: trimmed,
          assignment,
          probability,
          marginals,
          counts,
          weights,
        });
        setHistory((h) => [
          ...h,
          {
            round,
            timestamp: Date.now(),
            assignments: trimmed.map((player, i) => ({ player, role: assignment[i] })),
          },
        ]);
      }
    }, 110);
  }, [players, history, settings, rolling]);

  const recordOutcome = useCallback(
    (outcome: GameOutcome) => {
      if (!result) return;
      const targetRound = result.round;
      setHistory((h) =>
        h.map((round) => (round.round === targetRound ? { ...round, outcome } : round)),
      );
    },
    [result],
  );

  const rollback = useCallback(() => {
    if (intervalRef.current !== null) window.clearInterval(intervalRef.current);
    intervalRef.current = null;
    setRolling(false);
    setPreview(null);
    setResult(null);
    setHistory((h) => h.slice(0, -1));
  }, []);

  const resetHistory = useCallback(() => {
    if (intervalRef.current !== null) window.clearInterval(intervalRef.current);
    intervalRef.current = null;
    setRolling(false);
    setPreview(null);
    setResult(null);
    setHistory([]);
  }, []);

  const resetAll = useCallback(() => {
    if (intervalRef.current !== null) window.clearInterval(intervalRef.current);
    intervalRef.current = null;
    clearAll();
    setRolling(false);
    setPreview(null);
    setResult(null);
    setHistory([]);
    setPlayers([...DEFAULT_PLAYERS]);
    setSettings({ ...DEFAULT_SETTINGS });
    setPresets([]);
  }, []);

  const savePreset = useCallback(
    (name: string): boolean => {
      const trimmed = players.map((p) => p.trim());
      if (trimmed.some((p) => !p) || new Set(trimmed).size !== trimmed.length) return false;
      const preset: PartyPreset = {
        id: uid(),
        name: name.trim() || `Состав ${presets.length + 1}`,
        players: trimmed,
        createdAt: Date.now(),
      };
      setPresets((prev) => [preset, ...prev]);
      return true;
    },
    [players, presets.length],
  );

  const applyPreset = useCallback((preset: PartyPreset) => {
    setPlayers(preset.players.slice(0, 5));
  }, []);

  const deletePreset = useCallback((id: string) => {
    setPresets((prev) => prev.filter((p) => p.id !== id));
  }, []);

  const quickFill = useCallback(() => {
    setPlayers((prev) => prev.map((p, i) => (p.trim() ? p : EXAMPLE_PLAYERS[i] ?? `Игрок ${i + 1}`)));
  }, []);

  return {
    players,
    history,
    settings,
    presets,
    result,
    rolling,
    preview,
    playersValid,
    validationMessage,
    matrix,
    stats,
    currentOutcome,
    setPlayer,
    updateSettings,
    roll,
    recordOutcome,
    rollback,
    resetHistory,
    resetAll,
    savePreset,
    applyPreset,
    deletePreset,
    quickFill,
  };
}
