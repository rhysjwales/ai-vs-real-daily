import type { RoundResult } from '../types'
import { formatPuzzleNumber } from './daily'

export function buildShareText(options: {
  puzzleNumber: number
  results: RoundResult[]
  streak: number
  url: string
}): string {
  const score = options.results.filter((result) => result.correct).length
  const squares = options.results.map((result) => (result.correct ? '🟩' : '🟥')).join('')
  return [
    `AI vs Real ${formatPuzzleNumber(options.puzzleNumber)} - ${score}/5`,
    squares,
    `Streak: ${options.streak} | Spot the scams & AI slop`,
    options.url,
  ].join('\n')
}

export function currentAppUrl(): string {
  if (typeof window === 'undefined') return ''
  return `${window.location.origin}${window.location.pathname}`
}
