import type { Round } from '../types'

export function nextPracticeRound(rounds: Round[], recentIds: string[]): Round {
  const recent = new Set(recentIds.slice(-12))
  const pool = rounds.filter((round) => !recent.has(round.id))
  const source = pool.length > 0 ? pool : rounds
  return source[Math.floor(Math.random() * source.length)]
}
