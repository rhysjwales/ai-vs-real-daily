import { useEffect, useState } from 'react'
import type { RoundResult } from '../types'
import { formatCountdown, formatPuzzleNumber, msUntilNextUtcMidnight } from '../lib/daily'
import { buildShareText, currentAppUrl } from '../lib/share'

interface ResultCardProps {
  puzzleNumber: number
  results: RoundResult[]
  streak: number
  bestStreak: number
  mode: 'daily' | 'archive' | 'practice'
  onHome: () => void
  onPractice: () => void
}

export function ResultCard({
  puzzleNumber,
  results,
  streak,
  bestStreak,
  mode,
  onHome,
  onPractice,
}: ResultCardProps) {
  const score = results.filter((result) => result.correct).length
  const [copied, setCopied] = useState(false)
  const [countdown, setCountdown] = useState(() => formatCountdown(msUntilNextUtcMidnight()))

  useEffect(() => {
    const timer = window.setInterval(() => {
      setCountdown(formatCountdown(msUntilNextUtcMidnight()))
    }, 1000)
    return () => window.clearInterval(timer)
  }, [])

  async function copyResult() {
    const text = buildShareText({
      puzzleNumber,
      results,
      streak,
      url: currentAppUrl(),
    })
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
    } catch {
      setCopied(false)
    }
  }

  return (
    <section className="result-card stack">
      <p className="brand-kicker">
        {mode === 'practice' ? 'Practice complete' : `Puzzle ${formatPuzzleNumber(puzzleNumber)}`}
      </p>
      <h2>
        {score}/5
      </h2>
      <div className="share-grid" aria-label="Spoiler-free result squares">
        {results.map((result) => (result.correct ? '🟩' : '🟥')).join('')}
      </div>
      <div className="stats-strip">
        <div className="stat">
          <strong>{streak}</strong>
          <span>Streak</span>
        </div>
        <div className="stat">
          <strong>{bestStreak}</strong>
          <span>Best</span>
        </div>
        <div className="stat">
          <strong>{mode === 'daily' ? countdown : 'Open'}</strong>
          <span>{mode === 'daily' ? 'Next puzzle' : 'Practice'}</span>
        </div>
      </div>
      {mode !== 'practice' ? (
        <button type="button" className="primary-btn" onClick={copyResult}>
          {copied ? 'Copied' : 'Copy Result'}
        </button>
      ) : null}
      <p className="nudge">
        Daily play stays free. A small tip jar or extra pack may arrive later, with no paywall on the
        daily five.
      </p>
      <p className="nudge">
        Upcoming security and identity tools, including the AI & Identity Risk Check, will land on{' '}
        <a href="https://rhysj.wales" rel="noreferrer">
          rhysj.wales
        </a>
        .
      </p>
      <div className="future-slot" aria-hidden="true" />
      <div className="row">
        <button type="button" className="ghost-btn" onClick={onPractice}>
          Practice
        </button>
        <button type="button" className="ghost-btn" onClick={onHome}>
          Home
        </button>
      </div>
    </section>
  )
}
