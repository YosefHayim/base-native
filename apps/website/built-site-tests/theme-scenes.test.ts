import { afterAll, beforeAll, describe, expect, test } from 'vitest'

import type { BuiltSite } from '../build-steps/open-built-site.ts'
import { openBuiltSite } from '../build-steps/open-built-site.ts'

let site: BuiltSite

async function openSite() {
  site = await openBuiltSite()
}

async function closeSite() {
  await site.close()
}

const SCENE_NAMES = ['skeleton', 'air-cushion', 'octopus']

// Each scene carries its own name in the script that holds it.
async function openAndWatchScenes(path: string) {
  const page = await site.browser.newPage()
  const scripts: string[] = []

  page.on('response', async function rememberScript(response) {
    if (response.request().resourceType() == 'script') {
      const script = await response.text().catch(function leftThePage() {
        return ''
      })

      scripts.push(script)
    }
  })

  await page.goto(`${site.address}${path}`)

  function listLoadedScenes() {
    return SCENE_NAMES.filter(function isLoaded(sceneName) {
      return scripts.some(function holdsScene(script) {
        return script.includes(`name:'${sceneName}',secondsToDark`)
      })
    })
  }

  // Playwright's own wait for a quiet network sometimes never ends.
  async function waitForLastScript() {
    let earlierCount = -1

    while (earlierCount != scripts.length) {
      earlierCount = scripts.length
      await page.waitForTimeout(1000)
    }
  }

  return { page, listLoadedScenes, waitForLastScript }
}

function describeThemeScenes() {
  beforeAll(openSite)
  afterAll(closeSite)

  test.each(['/components/table', '/components/theme-toggle'])(
    'the archived scenes are never loaded on %s',
    async function loadsNone(path) {
      const { page, listLoadedScenes, waitForLastScript } =
        await openAndWatchScenes(path)

      await waitForLastScript()

      expect(listLoadedScenes()).toEqual([])
      await page.close()
    },
    30000,
  )
}

describe('the scenes of the theme button', describeThemeScenes)
