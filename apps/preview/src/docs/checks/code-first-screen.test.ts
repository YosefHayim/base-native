import { afterAll, beforeAll, describe, expect, test, vi } from 'vitest'

// The first reading compiles every component of the site, and that took a whole
// minute on a computer that was busy with something else.
const IMPORT_MILLISECONDS = 240_000

// The site is built in UTC. A visitor reads it in a time zone of their own.
async function writeFirstCodeSamples(timeZone: string) {
  vi.stubEnv('TZ', timeZone)
  vi.resetModules()

  const { cataloguePlaygrounds } = await import(
    '@/docs/catalogue/catalogue-playgrounds'
  )
  const { writeCodeSample } = await import(
    '@/docs/playground-section/code-sample'
  )
  const samples: Record<string, string> = {}

  for (const [href, playground] of Object.entries(cataloguePlaygrounds)) {
    if (playground != null) {
      samples[href] = writeCodeSample(playground, playground.start)
    }
  }

  return samples
}

function describeCodeOnTheFirstScreen() {
  let builtSamples: Record<string, string> = {}

  beforeAll(async function readBuiltPage() {
    builtSamples = await writeFirstCodeSamples('UTC')
  }, IMPORT_MILLISECONDS)

  afterAll(function restoreTimeZone() {
    vi.unstubAllEnvs()
  })

  test.each(['Asia/Jerusalem', 'Asia/Kolkata'])(
    'every playground shows the same code in the built page and in %s',
    async function readsTheSame(timeZone) {
      const visitorSamples = await writeFirstCodeSamples(timeZone)

      expect(Object.keys(builtSamples)).not.toHaveLength(0)
      expect(visitorSamples).toEqual(builtSamples)
    },
    IMPORT_MILLISECONDS,
  )
}

describe('code on the first screen', describeCodeOnTheFirstScreen)
