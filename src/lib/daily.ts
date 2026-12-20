import type { Format, Round } from '../types'
import { FORMATS, SECURITY_FORMATS } from './formats'

export const LAUNCH_DATE = '2026-12-20'
export const SCHEDULE_DAYS = 45
export const CURATED_DAYS = SCHEDULE_DAYS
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

function unused(pool: Round[], used: Set<string>): Round[] {
  return pool.filter((round) => !used.has(round.id))
}

function remainingByFormat(
  grouped: Record<Format, Round[]>,
  used: Set<string>,
): Record<Format, number> {
  return Object.fromEntries(
    FORMATS.map((format) => [format, unused(grouped[format], used).length]),
  ) as Record<Format, number>
}

function canFillFutureDays(remaining: Record<Format, number>, futureDays: number): boolean {
  if (futureDays <= 0) return true
  const total = FORMATS.reduce((sum, format) => sum + remaining[format], 0)
  if (total < futureDays * ROUNDS_PER_DAY) return false
  const capacity = FORMATS.reduce((sum, format) => sum + Math.min(remaining[format], futureDays), 0)
  return capacity >= futureDays * ROUNDS_PER_DAY
}

function chooseFormats(
  day: number,
  grouped: Record<Format, Round[]>,
  used: Set<string>,
  wantRealWorld: number,
): Format[] {
  const remaining = remainingByFormat(grouped, used)
  const futureDays = SCHEDULE_DAYS - day - 1
  const ranked = [...FORMATS].sort((a, b) => {
    const left = remaining[b] - remaining[a]
    if (left !== 0) return left
    return ((FORMATS.indexOf(a) + day) % FORMATS.length) - ((FORMATS.indexOf(b) + day) % FORMATS.length)
  })

  const chosen: Format[] = []
  for (const format of ranked) {
    if (chosen.length === ROUNDS_PER_DAY) break
    if (remaining[format] === 0) continue
    const next = [...chosen, format]
    const remainingSlots = ROUNDS_PER_DAY - next.length
    const security = next.filter((item) => SECURITY_FORMATS.has(item)).length
    const content = next.length - security
    if (security + remainingSlots < 2 || content + remainingSlots < 2) continue

    const after = { ...remaining }
    for (const item of next) after[item] -= 1
    if (!canFillFutureDays(after, futureDays)) continue

    const realWorldFormats = next.filter((item) => unusedRealWorld(grouped[item], used).length > 0).length
    const curatedFormats = next.filter((item) => unusedCurated(grouped[item], used).length > 0).length
    if (realWorldFormats + remainingSlots < wantRealWorld) continue
    if (curatedFormats + remainingSlots < ROUNDS_PER_DAY - wantRealWorld) continue
    chosen.push(format)
  }

  if (chosen.length !== ROUNDS_PER_DAY) {
    throw new Error(`Could not choose five formats for day ${day + 1}`)
  }
  return chosen
}

function unusedRealWorld(pool: Round[], used: Set<string>): Round[] {
  return unused(pool, used).filter((round) => round.realWorld)
}

function unusedCurated(pool: Round[], used: Set<string>): Round[] {
  return unused(pool, used).filter((round) => !round.realWorld)
}

function chooseRealWorldFormats(
  day: number,
  formats: Format[],
  grouped: Record<Format, Round[]>,
  used: Set<string>,
  wantRealWorld: number,
  realWorldLeft: number,
): Set<Format> {
  const futureDays = SCHEDULE_DAYS - day - 1
  const ranked = [...formats].sort((a, b) => {
    const left = unusedRealWorld(grouped[b], used).length - unusedRealWorld(grouped[a], used).length
    if (left !== 0) return left
    return FORMATS.indexOf(a) - FORMATS.indexOf(b)
  })

  const chosen = new Set<Format>()
  for (const format of ranked) {
    if (chosen.size === wantRealWorld) break
    if (unusedRealWorld(grouped[format], used).length === 0) continue
    chosen.add(format)
  }

  const leftAfter = realWorldLeft - chosen.size
  if (
    chosen.size !== wantRealWorld ||
    leftAfter > futureDays * 2 ||
    (futureDays > 0 && leftAfter < futureDays)
  ) {
    const detail = formats
      .map((format) => `${format}:${unusedRealWorld(grouped[format], used).length}`)
      .join(',')
    throw new Error(
      `Could not place ${wantRealWorld} real-world rounds on day ${day + 1} (${detail}; left ${realWorldLeft})`,
    )
  }
  return chosen
}

function pickRound(
  pool: Round[],
  used: Set<string>,
  preferFake: boolean,
  preferRealWorld: boolean,
): Round {
  const worldPool = preferRealWorld ? unusedRealWorld(pool, used) : unusedCurated(pool, used)
  const preferred = worldPool.find((round) => (round.verdict === 'fake') === preferFake)
  const chosen = preferred ?? worldPool[0]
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
  const realWorldTotal = rounds.filter((round) => round.realWorld).length
  let realWorldPlaced = 0

  for (let day = 0; day < SCHEDULE_DAYS; day += 1) {
    const daysLeft = SCHEDULE_DAYS - day
    const realWorldLeft = realWorldTotal - realWorldPlaced
    const minToday = Math.max(realWorldLeft > 0 ? 1 : 0, realWorldLeft - (daysLeft - 1) * 2)
    const maxToday = Math.min(2, realWorldLeft - Math.max(0, daysLeft - 1))
    const wantRealWorld = Math.max(minToday, Math.min(maxToday, day % 3 === 2 ? 1 : 2))
    const formats = chooseFormats(day, grouped, used, wantRealWorld)
    const realWorldFormats = chooseRealWorldFormats(
      day,
      formats,
      grouped,
      used,
      wantRealWorld,
      realWorldLeft,
    )
    const picks: Round[] = []
    let fakeCount = 0

    for (const format of formats) {
      const slotsLeft = formats.length - picks.length
      const preferFake = fakeCount < 2 || (fakeCount === 2 && slotsLeft > 1 && day % 2 === 0)
      const round = pickRound(grouped[format], used, preferFake, realWorldFormats.has(format))
      picks.push(round)
      if (round.verdict === 'fake') fakeCount += 1
      if (round.realWorld) realWorldPlaced += 1
    }

    days.push(shuffleWithSeed(picks, hashString(`order:${day}`)))
  }

  if (realWorldPlaced !== realWorldTotal) {
    throw new Error(`Placed ${realWorldPlaced} of ${realWorldTotal} real-world rounds`)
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
  if (number <= SCHEDULE_DAYS) {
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

export function dailyProgressMatches(rounds: Round[], roundIds: string[]): boolean {
  if (roundIds.length === 0) return true
  const ids = new Set(rounds.map((round) => round.id))
  return roundIds.every((id) => ids.has(id))
}
