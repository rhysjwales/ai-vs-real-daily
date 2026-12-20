import type {
  ArchiveRecord,
  DailyProgress,
  PersistedState,
  PlayerStats,
  RoundResult,
  Theme,
} from '../types'
import { utcDateString } from './daily'

const STORAGE_KEY = 'ai-vs-real:v1'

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

export function loadState(): PersistedState {
  if (!canUseStorage()) return defaultState()
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return defaultState()
    const parsed = JSON.parse(raw) as PersistedState
    if (parsed.version !== 1) return defaultState()
    return {
      ...defaultState(),
      ...parsed,
      stats: { ...emptyStats(), ...parsed.stats },
      archive: parsed.archive ?? {},
    }
  } catch {
    return defaultState()
  }
}

export function saveState(state: PersistedState): void {
  if (!canUseStorage()) return
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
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
