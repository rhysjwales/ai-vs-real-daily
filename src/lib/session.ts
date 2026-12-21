import { puzzleNumberForDate, utcDateString } from './daily'

export interface DailySession {
  date: string
  puzzleNumber: number
}

export function liveUtcDate(now = new Date()): string {
  return utcDateString(now)
}

export function pinDailySession(liveToday: string): DailySession {
  return {
    date: liveToday,
    puzzleNumber: puzzleNumberForDate(liveToday),
  }
}

export function dateForDailyScreen(pinnedDate: string | null, liveToday: string): string {
  return pinnedDate ?? liveToday
}

export function dateForHome(liveToday: string): string {
  return liveToday
}

export function progressForDate<T extends { date: string }>(
  progress: T | null | undefined,
  date: string,
): T | null {
  if (!progress || progress.date !== date) return null
  return progress
}

export function homeShowsCompletedDaily(
  progress: { date: string; completed: boolean } | null | undefined,
  liveToday: string,
): boolean {
  return Boolean(progress && progress.date === liveToday && progress.completed)
}
