import { createRequire } from 'node:module'
import { dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { expect, test } from 'vitest'

import { findTypeMistakes, listControlNames } from '../type-check-alone.mjs'

// The website is an Expo app, so it has the settings that a new app starts with.
const websiteFile = new URL(
  '../../../apps/preview/package.json',
  import.meta.url,
)
const requireInExpoApp = createRequire(websiteFile)

// It takes under a minute, and a few on a computer with few processors.
const CHECKS_EVERY_CONTROL_WITHIN = 600_000

test(
  'a new Expo app has no type error, with one control or with all of them',
  async function fitsNewApps() {
    const mistakes = await findTypeMistakes({
      copiesFolder: dirname(fileURLToPath(import.meta.url)),
      configFile: requireInExpoApp.resolve('expo/tsconfig.base'),
      names: listControlNames(),
    })

    expect(mistakes).toEqual([])
  },
  CHECKS_EVERY_CONTROL_WITHIN,
)
