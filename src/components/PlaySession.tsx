import { useEffect, useRef, useState } from 'react'
import type { Guess, Round, RoundResult } from '../types'
import { fakeLabel, isSecurityFormat, verdictLabel } from '../lib/formats'
import { ArtifactCard } from './ArtifactCard'
import { RealWorldReveal } from './RealWorldReveal'

interface PlaySessionProps {
  title: string
  rounds: Round[]
  initialResults?: RoundResult[]
  onGuess?: (results: RoundResult[]) => void
  onComplete: (results: RoundResult[]) => void
  onExit: () => void
}

export function PlaySession({
  title,
  rounds,
  initialResults = [],
  onGuess,
  onComplete,
  onExit,
}: PlaySessionProps) {
  const [results, setResults] = useState<RoundResult[]>(initialResults)
  const [revealed, setRevealed] = useState(false)
  const tellRef = useRef<HTMLDivElement>(null)
  const showingIndex = revealed ? results.length - 1 : results.length
  const round = rounds[showingIndex]
  const currentResult = revealed ? results[showingIndex] : undefined
  const fakeText = round ? fakeLabel(round.format) : 'AI'

  useEffect(() => {
    if (revealed) {
      tellRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
    }
  }, [revealed, showingIndex])

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (!round) return
      if (!revealed && (event.key === '1' || event.key === '2')) {
        event.preventDefault()
        submit(event.key === '1' ? 'real' : 'fake')
      }
      if (revealed && event.key === 'Enter') {
        event.preventDefault()
        goNext()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  function submit(guess: Guess) {
    if (!round || revealed) return
    const next = [
      ...results,
      { roundId: round.id, guess, correct: guess === round.verdict },
    ]
    setResults(next)
    setRevealed(true)
    onGuess?.(next)
  }

  function goNext() {
    if (results.length >= rounds.length) {
      onComplete(results)
      return
    }
    setRevealed(false)
  }

  if (!round) return null

  const correct = currentResult?.correct ?? false

  return (
    <section className="stack">
      <div className="play-meta">
        <button type="button" className="text-btn" onClick={onExit}>
          Back
        </button>
        <span>{title}</span>
        <span>
          Round {showingIndex + 1} of {rounds.length}
        </span>
      </div>
      <div className="progress-pips" aria-hidden="true">
        {rounds.map((item, pipIndex) => {
          const result = results[pipIndex]
          const className = result
            ? result.correct
              ? 'pip done-ok'
              : 'pip done-bad'
            : pipIndex === showingIndex
              ? 'pip current'
              : 'pip'
          return <span key={item.id} className={className} />
        })}
      </div>

      <ArtifactCard round={round} />

      {revealed && currentResult ? (
        <div ref={tellRef} className={`tell-panel ${correct ? 'ok' : 'bad'}`}>
          <div className="tell-kicker">{correct ? 'Correct' : 'Not quite'}</div>
          <strong>Verdict: {verdictLabel(round.format, round.verdict)}</strong>
          <p>
            <strong>The Tell. </strong>
            {round.tell}
          </p>
          {round.realWorld ? <RealWorldReveal realWorld={round.realWorld} /> : null}
          {isSecurityFormat(round.format) && round.verdict === 'fake' ? (
            <p className="nudge">
              More on scams and identity checks is coming on{' '}
              <a href="https://rhysj.wales" rel="noreferrer">
                rhysj.wales
              </a>
              , including the upcoming AI & Identity Risk Check.
            </p>
          ) : null}
          <button type="button" className="next-btn" onClick={goNext} style={{ marginTop: 12 }}>
            {results.length >= rounds.length ? 'See results' : 'Next round'}
          </button>
        </div>
      ) : (
        <div className="choice-row">
          <button type="button" className="choice-btn real" onClick={() => submit('real')}>
            Real
          </button>
          <button type="button" className="choice-btn fake" onClick={() => submit('fake')}>
            {fakeText}
          </button>
        </div>
      )}
      <p className="hint">Desktop: 1 for Real, 2 for {fakeText}, Enter for next.</p>
    </section>
  )
}
