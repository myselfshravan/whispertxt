import { describe, expect, it } from 'vitest'
import { GroqError } from '../src/lib/groq'
import { withRetries } from '../src/lib/retry'

function failing(errors: unknown[], result = 'ok') {
  let calls = 0
  const run = async () => {
    const error = errors[calls]
    calls += 1
    if (error) throw error
    return result
  }
  return { run, calls: () => calls }
}

function recorder() {
  const waits: [number, string][] = []
  return {
    waits,
    hooks: {
      sleep: async () => {},
      onWait: (seconds: number, reason: 'rate' | 'transient') => {
        waits.push([seconds, reason])
      },
    },
  }
}

describe('withRetries', () => {
  it('waits as long as Groq asks on rate limits, plus a second of slack', async () => {
    const { run, calls } = failing([new GroqError('rate', 'slow down', 7.2)])
    const { waits, hooks } = recorder()
    await expect(withRetries(run, hooks)).resolves.toBe('ok')
    expect(calls()).toBe(2)
    expect(waits).toEqual([[9, 'rate']])
  })

  it('falls back to a minute when a rate limit has no hint', async () => {
    const { run } = failing([new GroqError('rate', 'slow down')])
    const { waits, hooks } = recorder()
    await withRetries(run, hooks)
    expect(waits).toEqual([[61, 'rate']])
  })

  it('never gives up on rate limits', async () => {
    const errors = Array.from({ length: 20 }, () => new GroqError('rate', 'slow down', 1))
    const { run, calls } = failing(errors)
    const { hooks } = recorder()
    await expect(withRetries(run, hooks)).resolves.toBe('ok')
    expect(calls()).toBe(21)
  })

  it('backs off exponentially on server errors and gives up after five attempts', async () => {
    const errors = Array.from({ length: 10 }, () => new GroqError('server', 'boom'))
    const { run, calls } = failing(errors)
    const { waits, hooks } = recorder()
    await expect(withRetries(run, hooks)).rejects.toMatchObject({ kind: 'server' })
    expect(calls()).toBe(5)
    expect(waits.map(([s]) => s)).toEqual([2, 4, 8, 16])
  })

  it('fails straight away on a bad key or rejected file', async () => {
    for (const kind of ['auth', 'rejected'] as const) {
      const { run, calls } = failing([new GroqError(kind, 'no')])
      const { waits, hooks } = recorder()
      await expect(withRetries(run, hooks)).rejects.toMatchObject({ kind })
      expect(calls()).toBe(1)
      expect(waits).toEqual([])
    }
  })

  it('rethrows errors that are not from Groq untouched', async () => {
    const abort = new DOMException('aborted', 'AbortError')
    const { run } = failing([abort])
    await expect(withRetries(run, recorder().hooks)).rejects.toBe(abort)
  })
})
