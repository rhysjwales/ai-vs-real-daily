import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  STORAGE_KEY,
  defaultState,
  loadState,
  normalizePersistedState,
  parseStoredState,
} from '../src/lib/storage'

function installMemoryStorage() {
  const memory = new Map<string, string>()
  const localStorage = {
    getItem(key: string) {
      return memory.has(key) ? memory.get(key)! : null
    },
    setItem(key: string, value: string) {
      memory.set(key, value)
    },
    removeItem(key: string) {
      memory.delete(key)
    },
    clear() {
      memory.clear()
    },
  }
  vi.stubGlobal('window', { localStorage })
  return localStorage
}

function validState() {
  return {
    version: 1 as const,
    theme: 'dark' as const,
    daily: {
      date: '2026-12-21',
      puzzleNumber: 2,
      results: [{ roundId: 'email-001', guess: 'real' as const, correct: true }],
      completed: false,
    },
    stats: {
      played: 3,
      distribution: [0, 1, 0, 1, 1, 0] as [number, number, number, number, number, number],
      currentStreak: 2,
      bestStreak: 4,
      lastCompletedDate: '2026-12-20',
    },
    archive: {
      '1': {
        puzzleNumber: 1,
        date: '2026-12-20',
        score: 4,
        results: [{ roundId: 'news-001', guess: 'fake' as const, correct: true }],
      },
    },
  }
}

describe('persisted state normalisation', () => {
  it('keeps a valid saved payload intact', () => {
    expect(normalizePersistedState(validState())).toEqual(validState())
  })

  it('turns daily.results: null into an empty list instead of crashing later renders', () => {
    const state = normalizePersistedState({
      ...validState(),
      daily: {
        date: '2026-12-21',
        puzzleNumber: 2,
        results: null,
        completed: false,
      },
    })

    expect(state.daily).toEqual({
      date: '2026-12-21',
      puzzleNumber: 2,
      results: [],
      completed: false,
    })
    expect(() => state.daily!.results.map((result) => result.roundId)).not.toThrow()
  })

  it('falls back to defaults for malformed top-level shapes', () => {
    expect(normalizePersistedState(null)).toEqual(defaultState())
    expect(normalizePersistedState('nope')).toEqual(defaultState())
    expect(normalizePersistedState([])).toEqual(defaultState())
    expect(normalizePersistedState({ version: 2, theme: 'dark' })).toEqual(defaultState())
    expect(parseStoredState('{not json')).toEqual(defaultState())
    expect(parseStoredState(null)).toEqual(defaultState())
  })

  it('repairs malformed nested stats, archive, theme and daily values', () => {
    const state = normalizePersistedState({
      version: 1,
      theme: 'neon',
      daily: {
        date: '21-12-2026',
        puzzleNumber: 'two',
        results: [{ roundId: 12 }, null, { roundId: 'ok', guess: 'maybe', correct: true }],
        completed: 'yes',
      },
      stats: null,
      archive: ['bad'],
    })

    expect(state.theme).toBe('light')
    expect(state.daily).toBeNull()
    expect(state.stats).toEqual(defaultState().stats)
    expect(state.archive).toEqual({})
  })

  it('drops invalid round results while keeping usable daily progress', () => {
    const state = normalizePersistedState({
      version: 1,
      theme: 'light',
      daily: {
        date: '2026-12-21',
        results: [
          { roundId: 'email-001', guess: 'fake', correct: false },
          { roundId: 'broken', guess: 'real' },
          'nope',
        ],
        completed: true,
      },
      stats: {
        played: -4,
        distribution: [1, 2, 3],
        currentStreak: 'x',
        bestStreak: 2.8,
        lastCompletedDate: 'yesterday',
      },
      archive: {
        '1': { puzzleNumber: 1, date: '2026-12-20', score: 9, results: null },
        bad: { date: 'nope' },
      },
    })

    expect(state.daily).toEqual({
      date: '2026-12-21',
      puzzleNumber: 2,
      results: [{ roundId: 'email-001', guess: 'fake', correct: false }],
      completed: true,
    })
    expect(state.stats).toEqual({
      played: 0,
      distribution: [0, 0, 0, 0, 0, 0],
      currentStreak: 0,
      bestStreak: 2,
      lastCompletedDate: null,
    })
    expect(state.archive).toEqual({
      '1': {
        puzzleNumber: 1,
        date: '2026-12-20',
        score: 5,
        results: [],
      },
    })
  })
})

describe('loadState corrupted storage recovery', () => {
  beforeEach(() => {
    installMemoryStorage()
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('loads defaults when storage is empty', () => {
    expect(loadState()).toEqual(defaultState())
  })

  it('recovers from daily.results: null and rewrites a safe payload', () => {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        version: 1,
        theme: 'light',
        daily: {
          date: '2026-12-21',
          puzzleNumber: 2,
          results: null,
          completed: false,
        },
        stats: defaultState().stats,
        archive: {},
      }),
    )

    const loaded = loadState()
    expect(loaded.daily?.results).toEqual([])
    expect(() => loaded.daily!.results.map((result) => result.roundId)).not.toThrow()

    const rewritten = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? 'null') as {
      daily: { results: unknown }
    }
    expect(rewritten.daily.results).toEqual([])
    expect(loadState().daily?.results).toEqual([])
  })

  it('never throws on corrupted storage, including after reload', () => {
    const payloads = [
      '{',
      'null',
      '[]',
      JSON.stringify({ version: 1, daily: { results: null } }),
      JSON.stringify({ version: 1, stats: null, archive: null, daily: 'bad', theme: 1 }),
      JSON.stringify({
        version: 1,
        theme: 'dark',
        daily: { date: '2026-12-21', puzzleNumber: 2, results: { 0: 'bad' }, completed: false },
        stats: { distribution: null },
        archive: { '1': { results: null } },
      }),
    ]

    for (const payload of payloads) {
      window.localStorage.setItem(STORAGE_KEY, payload)
      expect(() => loadState()).not.toThrow()
      const loaded = loadState()
      expect(loaded.version).toBe(1)
      expect(Array.isArray(loaded.daily?.results ?? [])).toBe(true)
      expect(() => loaded.daily?.results.map((result) => result.roundId)).not.toThrow()
      expect(() => loadState()).not.toThrow()
    }
  })
})
