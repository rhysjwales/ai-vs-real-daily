import type {
  ArchiveRecord,
  DailyProgress,
  Guess,
  PersistedState,
  PlayerStats,
  RoundResult,
  Theme,
} from '../types'
import { puzzleNumberForDate, utcDateString } from './daily'

export const STORAGE_KEY = 'ai-vs-real:v1'

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/

const emptyStats = (): PlayerStats => ({
  played: 0,
  distribution: [0, 0, 0, 0, 0, 0],
  currentStreak: 0,
  bestStreak: 0,
  lastCompletedDate: null,
})

export const defaultState = (): PersistedState => ({
  version: 1,
  theme: 'light',
  daily: null,
  stats: emptyStats(),
  archive: {},
})

function canUseStorage(): boolean {
  return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined'
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function asNonNegativeInt(value: unknown, fallback = 0): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return fallback
  return Math.max(0, Math.floor(value))
}

function asDateString(value: unknown): string | null {
  return typeof value === 'string' && DATE_PATTERN.test(value) ? value : null
}

function normalizeTheme(value: unknown): Theme {
  return value === 'dark' ? 'dark' : 'light'
}

function normalizeGuess(value: unknown): Guess | null {
  return value === 'real' || value === 'fake' ? value : null
}

function normalizeRoundResult(value: unknown): RoundResult | null {
  if (!isRecord(value)) return null
  if (typeof value.roundId !== 'string' || value.roundId.length === 0) return null
  const guess = normalizeGuess(value.guess)
  if (!guess || typeof value.correct !== 'boolean') return null
  return { roundId: value.roundId, guess, correct: value.correct }
}

export function normalizeResults(value: unknown): RoundResult[] {
  if (!Array.isArray(value)) return []
  const results: RoundResult[] = []
  for (const item of value) {
    const result = normalizeRoundResult(item)
    if (result) results.push(result)
  }
  return results
}

function normalizeDaily(value: unknown): DailyProgress | null {
  if (value == null) return null
  if (!isRecord(value)) return null
  const date = asDateString(value.date)
  if (!date) return null
  const puzzleNumber =
    typeof value.puzzleNumber === 'number' && Number.isFinite(value.puzzleNumber)
      ? Math.max(1, Math.floor(value.puzzleNumber))
      : puzzleNumberForDate(date)
  return {
    date,
    puzzleNumber,
    results: normalizeResults(value.results),
    completed: value.completed === true,
  }
}

function normalizeDistribution(value: unknown): PlayerStats['distribution'] {
  const fallback = emptyStats().distribution
  if (!Array.isArray(value) || value.length !== 6) return fallback
  return [
    asNonNegativeInt(value[0]),
    asNonNegativeInt(value[1]),
    asNonNegativeInt(value[2]),
    asNonNegativeInt(value[3]),
    asNonNegativeInt(value[4]),
    asNonNegativeInt(value[5]),
  ]
}

function normalizeStats(value: unknown): PlayerStats {
  if (!isRecord(value)) return emptyStats()
  return {
    played: asNonNegativeInt(value.played),
    distribution: normalizeDistribution(value.distribution),
    currentStreak: asNonNegativeInt(value.currentStreak),
    bestStreak: asNonNegativeInt(value.bestStreak),
    lastCompletedDate: asDateString(value.lastCompletedDate),
  }
}

function normalizeArchiveRecord(value: unknown, key: string): ArchiveRecord | null {
  if (!isRecord(value)) return null
  const date = asDateString(value.date)
  if (!date) return null
  const puzzleNumber =
    typeof value.puzzleNumber === 'number' && Number.isFinite(value.puzzleNumber)
      ? Math.max(1, Math.floor(value.puzzleNumber))
      : Number(key)
  if (!Number.isFinite(puzzleNumber) || puzzleNumber < 1) return null
  const results = normalizeResults(value.results)
  const score =
    typeof value.score === 'number' && Number.isFinite(value.score)
      ? Math.max(0, Math.min(5, Math.floor(value.score)))
      : results.filter((result) => result.correct).length
  return {
    puzzleNumber,
    date,
    score,
    results,
  }
}

function normalizeArchive(value: unknown): Record<string, ArchiveRecord> {
  if (!isRecord(value)) return {}
  const archive: Record<string, ArchiveRecord> = {}
  for (const [key, record] of Object.entries(value)) {
    const normalized = normalizeArchiveRecord(record, key)
    if (normalized) archive[String(normalized.puzzleNumber)] = normalized
  }
  return archive
}

export function normalizePersistedState(value: unknown): PersistedState {
  if (!isRecord(value) || value.version !== 1) return defaultState()
  return {
    version: 1,
    theme: normalizeTheme(value.theme),
    daily: normalizeDaily(value.daily),
    stats: normalizeStats(value.stats),
    archive: normalizeArchive(value.archive),
  }
}

export function parseStoredState(raw: string | null): PersistedState {
  if (!raw) return defaultState()
  try {
    return normalizePersistedState(JSON.parse(raw) as unknown)
  } catch {
    return defaultState()
  }
}

export function loadState(): PersistedState {
  if (!canUseStorage()) return defaultState()
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    const state = parseStoredState(raw)
    if (raw) {
      const normalized = JSON.stringify(state)
      if (normalized !== raw) {
        window.localStorage.setItem(STORAGE_KEY, normalized)
      }
    }
    return state
  } catch {
    return defaultState()
  }
}

export function saveState(state: PersistedState): void {
  if (!canUseStorage()) return
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(normalizePersistedState(state)))
}

export function applyTheme(theme: Theme): void {
  if (typeof document === 'undefined') return
  document.documentElement.dataset.theme = theme
  document.documentElement.style.colorScheme = theme
}

function previousUtcDate(dateStr: string): string {
  const [year, month, day] = dateStr.split('-').map(Number)
  return new Date(Date.UTC(year, month - 1, day - 1)).toISOString().slice(0, 10)
}

export function visibleStreak(stats: PlayerStats, today = utcDateString()): number {
  if (!stats.lastCompletedDate) return 0
  if (stats.lastCompletedDate === today || stats.lastCompletedDate === previousUtcDate(today)) {
    return stats.currentStreak
  }
  return 0
}

export function recordDailyGuess(
  state: PersistedState,
  progress: DailyProgress,
): PersistedState {
  return { ...state, daily: progress }
}

export function completeDaily(
  state: PersistedState,
  progress: DailyProgress,
): PersistedState {
  const score = progress.results.filter((result) => result.correct).length
  const today = progress.date
  const stats = { ...state.stats, distribution: [...state.stats.distribution] as PlayerStats['distribution'] }

  if (stats.lastCompletedDate !== today) {
    const yesterday = previousUtcDate(today)
    stats.currentStreak = stats.lastCompletedDate === yesterday ? stats.currentStreak + 1 : 1
    stats.bestStreak = Math.max(stats.bestStreak, stats.currentStreak)
    stats.lastCompletedDate = today
    stats.played += 1
    stats.distribution[score] += 1
  }

  return {
    ...state,
    daily: { ...progress, completed: true },
    stats,
  }
}

export function completeArchive(
  state: PersistedState,
  record: ArchiveRecord,
): PersistedState {
  return {
    ...state,
    archive: {
      ...state.archive,
      [String(record.puzzleNumber)]: record,
    },
  }
}

export function scoreResults(results: RoundResult[]): number {
  return results.filter((result) => result.correct).length
}
