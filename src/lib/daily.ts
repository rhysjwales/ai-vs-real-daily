import type { Format, Round } from '../types'
import { FORMATS, SECURITY_FORMATS } from './formats'

export const LAUNCH_DATE = '2026-12-20'
export const CURATED_DAYS = 30
export const ROUNDS_PER_DAY = 5

const MS_PER_DAY = 86_400_000

export function utcDateString(date = new Date()): string {
  return date.toISOString().slice(0, 10)
}

export function parseUtcDate(dateStr: string): number {
  const [year, month, day] = dateStr.split('-').map(Number)
  return Date.UTC(year, month - 1, day)
}

export function puzzleNumberForDate(dateStr: string): number {
  const delta = parseUtcDate(dateStr) - parseUtcDate(LAUNCH_DATE)
  return Math.floor(delta / MS_PER_DAY) + 1
}

export function dateForPuzzleNumber(puzzleNumber: number): string {
  const stamp = parseUtcDate(LAUNCH_DATE) + (puzzleNumber - 1) * MS_PER_DAY
  return new Date(stamp).toISOString().slice(0, 10)
}

export function formatPuzzleNumber(puzzleNumber: number): string {
  return `#${String(puzzleNumber).padStart(3, '0')}`
}

export function msUntilNextUtcMidnight(now = new Date()): number {
  const next = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1)
  return Math.max(0, next - now.getTime())
}

export function formatCountdown(ms: number): string {
  const total = Math.floor(ms / 1000)
  const hours = Math.floor(total / 3600)
  const minutes = Math.floor((total % 3600) / 60)
  const seconds = total % 60
  return [hours, minutes, seconds].map((n) => String(n).padStart(2, '0')).join(':')
}

function hashString(input: string): number {
  let hash = 2166136261
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i)
    hash = Math.imul(hash, 16777619)
  }
  return hash >>> 0
}

function mulberry32(seed: number): () => number {
  let t = seed >>> 0
  return () => {
    t += 0x6d2b79f5
    let r = Math.imul(t ^ (t >>> 15), 1 | t)
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r)
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296
  }
}

function shuffleWithSeed<T>(items: T[], seed: number): T[] {
  const next = [...items]
  const rand = mulberry32(seed)
  for (let i = next.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rand() * (i + 1))
    ;[next[i], next[j]] = [next[j], next[i]]
  }
  return next
}

function groupByFormat(rounds: Round[]): Record<Format, Round[]> {
  const grouped = {
    email: [] as Round[],
    invoice: [] as Round[],
    oauth: [] as Round[],
    linkedin: [] as Round[],
    review: [] as Round[],
    news: [] as Round[],
  }
  for (const round of rounds) {
    grouped[round.format].push(round)
  }
  for (const format of FORMATS) {
    grouped[format].sort((a, b) => a.id.localeCompare(b.id))
  }
  return grouped
}

function pickRound(
  pool: Round[],
  used: Set<string>,
  preferFake: boolean,
): Round {
  const available = pool.filter((round) => !used.has(round.id))
  const preferred = available.find((round) => (round.verdict === 'fake') === preferFake)
  const chosen = preferred ?? available[0]
  if (!chosen) {
    throw new Error('Not enough unused rounds to build the daily schedule')
  }
  used.add(chosen.id)
  return chosen
}

export function buildCuratedSchedule(rounds: Round[]): Round[][] {
  const grouped = groupByFormat(rounds)
  const used = new Set<string>()
  const days: Round[][] = []

  for (let day = 0; day < CURATED_DAYS; day += 1) {
    const skip = FORMATS[day % FORMATS.length]
    const formats = FORMATS.filter((format) => format !== skip)
    const picks: Round[] = []
    let fakeCount = 0

    for (const format of formats) {
      const remainingSlots = formats.length - picks.length
      const preferFake =
        fakeCount < 2 || (fakeCount === 2 && remainingSlots > 1 && day % 2 === 0)
      const round = pickRound(grouped[format], used, preferFake)
      picks.push(round)
      if (round.verdict === 'fake') fakeCount += 1
    }

    days.push(shuffleWithSeed(picks, hashString(`order:${day}`)))
  }

  return days
}

function seededMixedDay(dateStr: string, rounds: Round[]): Round[] {
  const grouped = groupByFormat(rounds)
  const seed = hashString(`daily:${dateStr}`)
  const rand = mulberry32(seed)
  const skip = FORMATS[Math.floor(rand() * FORMATS.length)]
  const formats = FORMATS.filter((format) => format !== skip)
  const picks: Round[] = []

  for (const format of formats) {
    const pool = grouped[format]
    const index = Math.floor(rand() * pool.length)
    picks.push(pool[index])
  }

  const hasSecurity = picks.some((round) => SECURITY_FORMATS.has(round.format))
  const hasContent = picks.some((round) => !SECURITY_FORMATS.has(round.format))
  if (!hasSecurity || !hasContent) {
    throw new Error('Seeded daily mix is missing a required format family')
  }

  return shuffleWithSeed(picks, seed ^ 0x9e3779b9)
}

export function getDailyRounds(dateStr: string, rounds: Round[]): Round[] {
  const number = puzzleNumberForDate(dateStr)
  if (number < 1) return []
  if (number <= CURATED_DAYS) {
    return buildCuratedSchedule(rounds)[number - 1]
  }
  return seededMixedDay(dateStr, rounds)
}

export function getArchiveDates(today = utcDateString()): string[] {
  const todayNumber = puzzleNumberForDate(today)
  const dates: string[] = []
  for (let n = 1; n < todayNumber; n += 1) {
    dates.push(dateForPuzzleNumber(n))
  }
  return dates.reverse()
}
