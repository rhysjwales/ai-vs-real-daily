import { describe, expect, it } from 'vitest'
import email from '../src/data/email.json'
import invoice from '../src/data/invoice.json'
import oauth from '../src/data/oauth.json'
import linkedin from '../src/data/linkedin.json'
import review from '../src/data/review.json'
import news from '../src/data/news.json'
import realWorld from '../src/data/real-world.json'
import type { DailyProgress, Round } from '../src/types'
import { dailyProgressMatches, getDailyRounds, puzzleNumberForDate } from '../src/lib/daily'
import {
  dateForDailyScreen,
  dateForHome,
  homeShowsCompletedDaily,
  pinDailySession,
  progressForDate,
} from '../src/lib/session'
import { completeDaily, defaultState } from '../src/lib/storage'

const rounds = [
  ...(email as Round[]),
  ...(invoice as Round[]),
  ...(oauth as Round[]),
  ...(linkedin as Round[]),
  ...(review as Round[]),
  ...(news as Round[]),
  ...(realWorld as Round[]),
]

function completedProgress(date: string): DailyProgress {
  const dailyRounds = getDailyRounds(date, rounds)
  return {
    date,
    puzzleNumber: puzzleNumberForDate(date),
    completed: true,
    results: dailyRounds.map((round) => ({
      roundId: round.id,
      guess: round.verdict,
      correct: true,
    })),
  }
}

describe('UTC midnight daily session pinning', () => {
  it('pins the puzzle date when a daily run starts', () => {
    const session = pinDailySession('2026-12-21')
    expect(session).toEqual({ date: '2026-12-21', puzzleNumber: 2 })
  })

  it('keeps an open daily session on the pinned date after UTC midnight', () => {
    const pinned = pinDailySession('2026-12-21').date
    const liveAfterMidnight = '2026-12-22'

    expect(dateForDailyScreen(pinned, liveAfterMidnight)).toBe('2026-12-21')
    expect(dateForHome(liveAfterMidnight)).toBe('2026-12-22')

    const pinnedRounds = getDailyRounds(pinned, rounds).map((round) => round.id)
    const nextDayRounds = getDailyRounds(liveAfterMidnight, rounds).map((round) => round.id)
    expect(pinnedRounds).toHaveLength(5)
    expect(nextDayRounds).toHaveLength(5)
    expect(pinnedRounds).not.toEqual(nextDayRounds)
  })

  it('keeps See results working for a session that finishes after midnight', () => {
    const pinned = pinDailySession('2026-12-21').date
    const liveAfterMidnight = '2026-12-22'
    const sessionDate = dateForDailyScreen(pinned, liveAfterMidnight)
    const progress = completedProgress(sessionDate)
    const sessionRounds = getDailyRounds(sessionDate, rounds)

    expect(progressForDate(progress, sessionDate)).toEqual(progress)
    expect(dailyProgressMatches(sessionRounds, progress.results.map((result) => result.roundId))).toBe(
      true,
    )
    expect(
      dailyProgressMatches(
        getDailyRounds(liveAfterMidnight, rounds),
        progress.results.map((result) => result.roundId),
      ),
    ).toBe(false)
  })

  it('does not mix saved guesses from the pinned day with the next UTC day', () => {
    const pinned = pinDailySession('2026-12-21').date
    const liveAfterMidnight = '2026-12-22'
    const firstRound = getDailyRounds(pinned, rounds)[0]
    const inProgress: DailyProgress = {
      date: pinned,
      puzzleNumber: puzzleNumberForDate(pinned),
      completed: false,
      results: [{ roundId: firstRound.id, guess: firstRound.verdict, correct: true }],
    }

    const sessionDate = dateForDailyScreen(pinned, liveAfterMidnight)
    const sessionRounds = getDailyRounds(sessionDate, rounds)
    expect(progressForDate(inProgress, sessionDate)?.results[0]?.roundId).toBe(firstRound.id)
    expect(dailyProgressMatches(sessionRounds, [firstRound.id])).toBe(true)
    expect(progressForDate(inProgress, liveAfterMidnight)).toBeNull()
  })

  it('lets Home offer the new UTC puzzle after a pinned session finishes past midnight', () => {
    const pinned = pinDailySession('2026-12-21').date
    const liveAfterMidnight = '2026-12-22'
    const finished = completeDaily(defaultState(), completedProgress(pinned))

    expect(finished.daily?.date).toBe('2026-12-21')
    expect(homeShowsCompletedDaily(finished.daily, liveAfterMidnight)).toBe(false)
    expect(progressForDate(finished.daily, dateForHome(liveAfterMidnight))).toBeNull()
    expect(puzzleNumberForDate(dateForHome(liveAfterMidnight))).toBe(3)
  })
})
