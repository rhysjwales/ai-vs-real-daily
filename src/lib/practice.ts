import type { Round } from '../types'

export type PracticeFilter = 'all' | 'real-world'

export function practicePool(rounds: Round[], filter: PracticeFilter): Round[] {
  if (filter === 'real-world') return rounds.filter((round) => Boolean(round.realWorld))
  return rounds
}

export function nextPracticeRound(rounds: Round[], recentIds: string[]): Round {
  const recent = new Set(recentIds.slice(-12))
  const pool = rounds.filter((round) => !recent.has(round.id))
  const source = pool.length > 0 ? pool : rounds
  return source[Math.floor(Math.random() * source.length)]
}
