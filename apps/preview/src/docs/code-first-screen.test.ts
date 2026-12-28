import { afterAll, describe, expect, test, vi } from 'vitest'

const IMPORT_MILLISECONDS = 60_000

// The site is built in UTC. A visitor reads it in a time zone of their own.
async function writeFirstCodeSamples(timeZone: string) {
  vi.stubEnv('TZ', timeZone)
  vi.resetModules()

  const { cataloguePlaygrounds } = await import('./catalogue-playgrounds')
  const { writeCodeSample } = await import('./playground-section/code-sample')
  const samples: Record<string, string> = {}

  for (const [href, playground] of Object.entries(cataloguePlaygrounds)) {
    if (playground != null) {
      samples[href] = writeCodeSample(playground, playground.start)
    }
  }

  return samples
}

function describeCodeOnTheFirstScreen() {
  afterAll(function restoreTimeZone() {
    vi.unstubAllEnvs()
  })

  test(
    'every playground shows the same code in the built page and in any time zone',
    async function readsTheSameEverywhere() {
      const builtSamples = await writeFirstCodeSamples('UTC')

      for (const timeZone of ['Asia/Jerusalem', 'Asia/Kolkata']) {
        const visitorSamples = await writeFirstCodeSamples(timeZone)

        expect(visitorSamples, timeZone).toEqual(builtSamples)
      }
    },
    IMPORT_MILLISECONDS,
  )
}

describe('code on the first screen', describeCodeOnTheFirstScreen)
