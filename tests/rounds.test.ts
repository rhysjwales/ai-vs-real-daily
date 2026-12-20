import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import email from '../src/data/email.json'
import invoice from '../src/data/invoice.json'
import oauth from '../src/data/oauth.json'
import linkedin from '../src/data/linkedin.json'
import review from '../src/data/review.json'
import news from '../src/data/news.json'
import realWorld from '../src/data/real-world.json'
import type { Format, Round } from '../src/types'
import { FORMATS } from '../src/lib/formats'
import {
  CURATED_DAYS,
  LAUNCH_DATE,
  buildCuratedSchedule,
  dateForPuzzleNumber,
  getDailyRounds,
  puzzleNumberForDate,
} from '../src/lib/daily'
import { practicePool } from '../src/lib/practice'
import { buildShareText } from '../src/lib/share'

const rounds = [
  ...(email as Round[]),
  ...(invoice as Round[]),
  ...(oauth as Round[]),
  ...(linkedin as Round[]),
  ...(review as Round[]),
  ...(news as Round[]),
  ...(realWorld as Round[]),
]

const EM_DASH = '\u2014'

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name)
    if (name === 'node_modules' || name === 'dist' || name === '.git') return []
    return statSync(path).isDirectory() ? walk(path) : [path]
  })
}

function promptKey(round: Round): string {
  if (round.email) return `${round.email.subject}\n${round.email.body}`
  if (round.invoice) return `${round.invoice.invoiceNumber}\n${round.invoice.paymentNote}\n${round.invoice.total}`
  if (round.oauth) return `${round.oauth.appName}\n${round.oauth.scopes.join('|')}`
  if (round.linkedin) return round.linkedin.body
  if (round.review) return `${round.review.title}\n${round.review.body}`
  if (round.news) return `${round.news.headline}\n${round.news.deck}`
  return round.id
}

function assertArtifact(round: Round): void {
  const payload = round[round.format]
  expect(payload, `${round.id} is missing its ${round.format} artifact`).toBeTruthy()
  if (round.format === 'email' && round.email) {
    expect(round.email.fromName.length).toBeGreaterThan(1)
    expect(round.email.fromAddress).toContain('@')
    expect(round.email.subject.length).toBeGreaterThan(3)
    expect(round.email.body.length).toBeGreaterThan(20)
  }
  if (round.format === 'invoice' && round.invoice) {
    expect(round.invoice.lines.length).toBeGreaterThan(0)
    expect(round.invoice.total.length).toBeGreaterThan(1)
    expect(round.invoice.paymentNote.length).toBeGreaterThan(10)
  }
  if (round.format === 'oauth' && round.oauth) {
    expect(round.oauth.scopes.length).toBeGreaterThan(1)
    expect(typeof round.oauth.verified).toBe('boolean')
  }
  if (round.format === 'linkedin' && round.linkedin) {
    expect(round.linkedin.body.length).toBeGreaterThan(40)
  }
  if (round.format === 'review' && round.review) {
    expect(round.review.stars).toBeGreaterThanOrEqual(1)
    expect(round.review.stars).toBeLessThanOrEqual(5)
    expect(round.review.body.length).toBeGreaterThan(40)
  }
  if (round.format === 'news' && round.news) {
    expect(round.news.headline.length).toBeGreaterThanOrEqual(8)
    expect(round.news.deck.length).toBeGreaterThan(20)
  }
}

describe('round pack', () => {
  it('contains at least 228 unique, valid rounds', () => {
    expect(rounds.length).toBeGreaterThanOrEqual(228)
    expect(rounds.filter((round) => round.realWorld).length).toBe(78)
    const ids = rounds.map((round) => round.id)
    expect(new Set(ids).size).toBe(ids.length)
    const prompts = rounds.map(promptKey)
    expect(new Set(prompts).size).toBe(prompts.length)

    for (const round of rounds) {
      expect(FORMATS).toContain(round.format)
      expect(['real', 'fake']).toContain(round.verdict)
      expect(round.tell.length).toBeGreaterThan(20)
      expect(round.tell).not.toContain(EM_DASH)
      assertArtifact(round)
    }
  })

  it('spreads rounds evenly across the six formats and stays near 50/50', () => {
    const byFormat = Object.fromEntries(FORMATS.map((format) => [format, 0])) as Record<Format, number>
    let real = 0
    for (const round of rounds) {
      byFormat[round.format] += 1
      if (round.verdict === 'real') real += 1
    }
    for (const format of FORMATS) {
      expect(byFormat[format]).toBeGreaterThanOrEqual(25)
    }
    const ratio = real / rounds.length
    expect(ratio).toBeGreaterThanOrEqual(0.4)
    expect(ratio).toBeLessThanOrEqual(0.6)
  })

  it('keeps real-world cases sourced and playable, with no meta card text', () => {
    const cases = rounds.filter((round) => round.realWorld)
    expect(cases).toHaveLength(78)
    const meta =
      /\[[A-Za-z]|set out in three|summarised several|Hosts summarise|Shown after you click|according to the BBC News report|not your registrar|not from Companies House|appears to come from|Choose which access|Permissions requested|Sample review for|summary of BBC News alerts/
    for (const round of cases) {
      const realWorld = round.realWorld!
      expect(realWorld.context.length).toBeGreaterThan(20)
      expect(realWorld.sourceName.length).toBeGreaterThan(3)
      expect(realWorld.sourceUrl.startsWith('https://')).toBe(true)
      expect(['verbatim', 'paraphrased', 'reconstructed']).toContain(realWorld.artifactBasis)
      const card = JSON.stringify(round.email ?? round.invoice ?? round.oauth ?? round.linkedin ?? round.review ?? round.news)
      expect(card, `${round.id} still reads like a description`).not.toMatch(meta)
      expect(card).not.toContain('[.]')
    }
  })

  it('lets Practice drill the real-world cases on their own', () => {
    expect(practicePool(rounds, 'all')).toHaveLength(rounds.length)
    expect(practicePool(rounds, 'real-world')).toHaveLength(78)
    expect(practicePool(rounds, 'real-world').every((round) => round.realWorld)).toBe(true)
  })

  it('keeps em dashes out of source, copy and round text', () => {
    const root = join(process.cwd())
    const files = walk(root).filter((file) =>
      /\.(ts|tsx|css|html|json|md|svg)$/.test(file),
    )
    for (const file of files) {
      const text = readFileSync(file, 'utf8')
      expect(text.includes(EM_DASH), `${file} contains an em dash`).toBe(false)
    }
  })
})

describe('daily selection', () => {
  it('numbers puzzles from launch day and stays deterministic', () => {
    expect(puzzleNumberForDate(LAUNCH_DATE)).toBe(1)
    expect(puzzleNumberForDate('2026-12-21')).toBe(2)
    expect(dateForPuzzleNumber(1)).toBe(LAUNCH_DATE)

    const first = getDailyRounds(LAUNCH_DATE, rounds).map((round) => round.id)
    const again = getDailyRounds(LAUNCH_DATE, rounds).map((round) => round.id)
    const next = getDailyRounds('2026-12-21', rounds).map((round) => round.id)
    expect(first).toEqual(again)
    expect(first).toHaveLength(5)
    expect(next).not.toEqual(first)
  })

  it('builds 45 balanced days with mixed formats, real-world cases and no repeats', () => {
    const schedule = buildCuratedSchedule(rounds)
    expect(schedule).toHaveLength(CURATED_DAYS)
    const seen = new Set<string>()
    const realWorldSeen = new Set<string>()

    for (const day of schedule) {
      expect(day).toHaveLength(5)
      const formats = new Set(day.map((round) => round.format))
      expect(formats.size).toBe(5)
      const security = day.filter((round) =>
        ['email', 'invoice', 'oauth'].includes(round.format),
      )
      const content = day.filter((round) =>
        ['linkedin', 'review', 'news'].includes(round.format),
      )
      expect(security.length).toBeGreaterThanOrEqual(2)
      expect(content.length).toBeGreaterThanOrEqual(2)
      const fakeCount = day.filter((round) => round.verdict === 'fake').length
      expect(fakeCount).toBeGreaterThanOrEqual(1)
      expect(fakeCount).toBeLessThanOrEqual(4)
      const realWorldCount = day.filter((round) => round.realWorld).length
      expect(realWorldCount).toBeGreaterThanOrEqual(1)
      expect(realWorldCount).toBeLessThanOrEqual(2)
      expect(day.some((round) => !round.realWorld)).toBe(true)
      for (const round of day) {
        expect(seen.has(round.id)).toBe(false)
        seen.add(round.id)
        if (round.realWorld) realWorldSeen.add(round.id)
      }
    }

    expect(seen.size).toBe(CURATED_DAYS * 5)
    expect(realWorldSeen.size).toBe(78)
  })

  it('builds a spoiler-free share block with no em dash', () => {
    const text = buildShareText({
      puzzleNumber: 1,
      results: [
        { roundId: 'a', guess: 'real', correct: true },
        { roundId: 'b', guess: 'fake', correct: true },
        { roundId: 'c', guess: 'real', correct: false },
        { roundId: 'd', guess: 'fake', correct: true },
        { roundId: 'e', guess: 'real', correct: true },
      ],
      streak: 1,
      url: 'https://example.test/',
    })
    expect(text).toContain('AI vs Real #001 - 4/5')
    expect(text).toContain('🟩🟩🟥🟩🟩')
    expect(text).toContain('Streak: 1 | Spot the scams & AI slop')
    expect(text).not.toContain(EM_DASH)
  })
})
