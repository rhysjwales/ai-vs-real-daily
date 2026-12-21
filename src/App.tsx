import { useEffect, useRef, useState } from 'react'
import { rounds } from './data/loadRounds'
import {
  dailyProgressMatches,
  formatPuzzleNumber,
  getArchiveDates,
  getDailyRounds,
  puzzleNumberForDate,
  utcDateString,
} from './lib/daily'
import { nextPracticeRound, practicePool, type PracticeFilter } from './lib/practice'
import {
  dateForDailyScreen,
  dateForHome,
  pinDailySession,
  progressForDate,
} from './lib/session'
import {
  applyTheme,
  completeArchive,
  completeDaily,
  loadState,
  recordDailyGuess,
  saveState,
  scoreResults,
  visibleStreak,
} from './lib/storage'
import type { PersistedState, Round, RoundResult, Theme } from './types'
import { ArtifactCard } from './components/ArtifactCard'
import { Footer } from './components/Footer'
import { Header } from './components/Header'
import { PlaySession } from './components/PlaySession'
import { RealWorldReveal } from './components/RealWorldReveal'
import { ResultCard } from './components/ResultCard'

type Screen = 'home' | 'daily' | 'practice' | 'archive' | 'archive-play' | 'review'

export default function App() {
  const liveToday = utcDateString()
  const homeToday = dateForHome(liveToday)
  const [dailySessionDate, setDailySessionDate] = useState<string | null>(null)
  const today = dateForDailyScreen(dailySessionDate, liveToday)
  const puzzleNumber = puzzleNumberForDate(today)
  const homePuzzleNumber = puzzleNumberForDate(homeToday)
  const dailyRounds = getDailyRounds(today, rounds)
  const [state, setState] = useState<PersistedState>(() => loadState())
  const [screen, setScreen] = useState<Screen>('home')
  const [archiveDate, setArchiveDate] = useState<string | null>(null)
  const [practiceRound, setPracticeRound] = useState<Round>(() => nextPracticeRound(rounds, []))
  const [practiceGuess, setPracticeGuess] = useState<RoundResult | null>(null)
  const [practiceScore, setPracticeScore] = useState({ correct: 0, played: 0 })
  const [practiceRecent, setPracticeRecent] = useState<string[]>([])
  const [practiceFilter, setPracticeFilter] = useState<PracticeFilter>('all')
  const [reviewResults, setReviewResults] = useState<RoundResult[] | null>(null)

  const streak = visibleStreak(state.stats, homeToday)
  const savedDaily = progressForDate(state.daily, today)
  const savedResults = Array.isArray(savedDaily?.results) ? savedDaily.results : []
  const dailyProgress =
    savedDaily && dailyProgressMatches(dailyRounds, savedResults.map((result) => result.roundId))
      ? { ...savedDaily, results: savedResults }
      : null
  const dailyDone = Boolean(dailyProgress?.completed)
  const homeSavedDaily = progressForDate(state.daily, homeToday)
  const homeDailyRounds = getDailyRounds(homeToday, rounds)
  const homeDailyProgress =
    homeSavedDaily &&
    dailyProgressMatches(
      homeDailyRounds,
      (Array.isArray(homeSavedDaily.results) ? homeSavedDaily.results : []).map((result) => result.roundId),
    )
      ? homeSavedDaily
      : null
  const homeDailyDone = Boolean(homeDailyProgress?.completed)

  function persist(next: PersistedState) {
    setState(next)
    saveState(next)
  }

  function toggleTheme() {
    const theme: Theme = state.theme === 'light' ? 'dark' : 'light'
    applyTheme(theme)
    persist({ ...state, theme })
  }

  function goHome() {
    setDailySessionDate(null)
    setScreen('home')
    setReviewResults(null)
    setPracticeGuess(null)
  }

  function openDaily() {
    setDailySessionDate(pinDailySession(utcDateString()).date)
    setScreen('daily')
  }

  const archiveRounds = archiveDate ? getDailyRounds(archiveDate, rounds) : []
  const archiveNumber = archiveDate ? puzzleNumberForDate(archiveDate) : 0
  const archiveRecord = archiveNumber ? state.archive[String(archiveNumber)] : undefined

  return (
    <div className="app-shell">
      <Header theme={state.theme} onToggleTheme={toggleTheme} onHome={goHome} />

      {screen === 'home' ? (
        <main className="stack">
          <section className="hero-card">
            <p className="brand-kicker">
              {homePuzzleNumber > 0 ? `Puzzle ${formatPuzzleNumber(homePuzzleNumber)}` : 'Coming soon'}
            </p>
            <h2>Spot the scam. Clock the slop.</h2>
            <p className="lede">
              Five rounds. One UTC day. Emails, invoices, consent prompts, posts, reviews and
              headlines. Decide in a second, then read The Tell.
            </p>
            {homePuzzleNumber < 1 ? (
              <p>The first puzzle opens on 20 December 2026.</p>
            ) : homeDailyDone && homeDailyProgress ? (
              <button type="button" className="primary-btn" onClick={openDaily}>
                See today's result
              </button>
            ) : (
              <button type="button" className="primary-btn" onClick={openDaily}>
                {homeDailyProgress?.results.length ? 'Continue today' : "Play today's five"}
              </button>
            )}
          </section>

          <div className="stats-strip">
            <div className="stat">
              <strong>{streak}</strong>
              <span>Streak</span>
            </div>
            <div className="stat">
              <strong>{state.stats.bestStreak}</strong>
              <span>Best</span>
            </div>
            <div className="stat">
              <strong>{state.stats.played}</strong>
              <span>Played</span>
            </div>
          </div>

          <div className="row">
            <button type="button" className="ghost-btn" onClick={() => setScreen('practice')}>
              Practice
            </button>
            <button type="button" className="ghost-btn" onClick={() => setScreen('archive')}>
              Archive
            </button>
          </div>
        </main>
      ) : null}

      {screen === 'daily' && dailyDone && dailyProgress ? (
        <ResultCard
          puzzleNumber={puzzleNumber}
          results={dailyProgress.results}
          streak={streak}
          bestStreak={state.stats.bestStreak}
          mode="daily"
          onHome={goHome}
          onPractice={() => setScreen('practice')}
        />
      ) : null}

      {screen === 'daily' && !dailyDone ? (
        <PlaySession
          title={`Daily ${formatPuzzleNumber(puzzleNumber)}`}
          rounds={dailyRounds}
          initialResults={dailyProgress?.results ?? []}
          onGuess={(results) => {
            persist(
              recordDailyGuess(state, {
                date: today,
                puzzleNumber,
                results,
                completed: false,
              }),
            )
          }}
          onComplete={(results) => {
            persist(
              completeDaily(state, {
                date: today,
                puzzleNumber,
                results,
                completed: true,
              }),
            )
          }}
          onExit={goHome}
        />
      ) : null}

      {screen === 'practice' ? (
        <PracticeView
          round={practiceRound}
          guess={practiceGuess}
          score={practiceScore}
          filter={practiceFilter}
          onFilter={(filter) => {
            setPracticeFilter(filter)
            setPracticeRecent([])
            setPracticeGuess(null)
            setPracticeRound(nextPracticeRound(practicePool(rounds, filter), []))
          }}
          onGuess={(guess) => {
            const result = {
              roundId: practiceRound.id,
              guess,
              correct: guess === practiceRound.verdict,
            }
            setPracticeGuess(result)
            setPracticeScore((current) => ({
              correct: current.correct + (result.correct ? 1 : 0),
              played: current.played + 1,
            }))
          }}
          onNext={() => {
            const recent = [...practiceRecent, practiceRound.id]
            setPracticeRecent(recent)
            setPracticeRound(nextPracticeRound(practicePool(rounds, practiceFilter), recent))
            setPracticeGuess(null)
          }}
          onExit={goHome}
        />
      ) : null}

      {screen === 'archive' ? (
        <section className="panel stack">
          <h2>Archive</h2>
          <p className="lede">Replay past daily puzzles. Archive scores stay off today's streak.</p>
          {getArchiveDates(homeToday).length === 0 ? (
            <p>Past puzzles appear here from tomorrow.</p>
          ) : (
            <div className="archive-list">
              {getArchiveDates(homeToday).map((date) => {
                const number = puzzleNumberForDate(date)
                const record = state.archive[String(number)]
                return (
                  <button
                    key={date}
                    type="button"
                    className="archive-item"
                    onClick={() => {
                      setArchiveDate(date)
                      setScreen(record ? 'review' : 'archive-play')
                      setReviewResults(record?.results ?? null)
                    }}
                  >
                    <span>
                      {formatPuzzleNumber(number)} · {date}
                    </span>
                    <span>{record ? `${record.score}/5` : 'Play'}</span>
                  </button>
                )
              })}
            </div>
          )}
        </section>
      ) : null}

      {screen === 'archive-play' && archiveDate ? (
        archiveRecord ? (
          <ResultCard
            puzzleNumber={archiveNumber}
            results={archiveRecord.results}
            streak={streak}
            bestStreak={state.stats.bestStreak}
            mode="archive"
            onHome={goHome}
            onPractice={() => setScreen('practice')}
          />
        ) : (
          <PlaySession
            title={`Archive ${formatPuzzleNumber(archiveNumber)}`}
            rounds={archiveRounds}
            onComplete={(results) => {
              persist(
                completeArchive(state, {
                  puzzleNumber: archiveNumber,
                  date: archiveDate,
                  score: scoreResults(results),
                  results,
                }),
              )
              setScreen('archive-play')
            }}
            onExit={() => setScreen('archive')}
          />
        )
      ) : null}

      {screen === 'review' && reviewResults && archiveDate ? (
        <ResultCard
          puzzleNumber={archiveNumber}
          results={reviewResults}
          streak={streak}
          bestStreak={state.stats.bestStreak}
          mode="archive"
          onHome={goHome}
          onPractice={() => setScreen('practice')}
        />
      ) : null}

      <Footer />
    </div>
  )
}

function PracticeView({
  round,
  guess,
  score,
  filter,
  onFilter,
  onGuess,
  onNext,
  onExit,
}: {
  round: Round
  guess: RoundResult | null
  score: { correct: number; played: number }
  filter: PracticeFilter
  onFilter: (filter: PracticeFilter) => void
  onGuess: (guess: 'real' | 'fake') => void
  onNext: () => void
  onExit: () => void
}) {
  const fakeText = round.format === 'email' || round.format === 'invoice' || round.format === 'oauth' ? 'Scam' : 'AI'
  const tellRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (guess) {
      tellRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
    }
  }, [guess])

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (!guess && (event.key === '1' || event.key === '2')) {
        event.preventDefault()
        onGuess(event.key === '1' ? 'real' : 'fake')
      }
      if (guess && event.key === 'Enter') {
        event.preventDefault()
        onNext()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [guess, onGuess, onNext])

  return (
    <section className="stack">
      <div className="play-meta">
        <button type="button" className="text-btn" onClick={onExit}>
          Back
        </button>
        <span>Practice</span>
        <span>
          {score.correct}/{score.played}
        </span>
      </div>
      <div className="filter-row" role="group" aria-label="Practice filter">
        <button
          type="button"
          className={`filter-pill ${filter === 'all' ? 'active' : ''}`}
          aria-pressed={filter === 'all'}
          onClick={() => onFilter('all')}
        >
          All Rounds
        </button>
        <button
          type="button"
          className={`filter-pill ${filter === 'real-world' ? 'active' : ''}`}
          aria-pressed={filter === 'real-world'}
          onClick={() => onFilter('real-world')}
        >
          Real-World Cases
        </button>
      </div>
      <ArtifactCard round={round} />
      {guess ? (
        <div ref={tellRef} className={`tell-panel ${guess.correct ? 'ok' : 'bad'}`}>
          <div className="tell-kicker">{guess.correct ? 'Correct' : 'Not quite'}</div>
          <strong>
            Verdict:{' '}
            {round.verdict === 'real'
              ? 'Real'
              : fakeText}
          </strong>
          <p>
            <strong>The Tell. </strong>
            {round.tell}
          </p>
          {round.realWorld ? <RealWorldReveal realWorld={round.realWorld} /> : null}
          {(round.format === 'email' || round.format === 'invoice' || round.format === 'oauth') &&
          round.verdict === 'fake' ? (
            <p className="nudge">
              More on scams and identity checks is coming on{' '}
              <a href="https://rhysj.wales" rel="noreferrer">
                rhysj.wales
              </a>
              , including the upcoming AI & Identity Risk Check.
            </p>
          ) : null}
          <button type="button" className="next-btn" onClick={onNext} style={{ marginTop: 12 }}>
            Next round
          </button>
        </div>
      ) : (
        <div className="choice-row">
          <button type="button" className="choice-btn real" onClick={() => onGuess('real')}>
            Real
          </button>
          <button type="button" className="choice-btn fake" onClick={() => onGuess('fake')}>
            {fakeText}
          </button>
        </div>
      )}
      <p className="hint">Desktop: 1 for Real, 2 for {fakeText}, Enter for next.</p>
    </section>
  )
}
