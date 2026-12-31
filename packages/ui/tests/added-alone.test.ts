import { createRequire } from 'node:module'
import { URL } from 'node:url'
import { expect, test } from 'vitest'

import { listPublishedNames } from '../command/component-copies.mjs'
import { kitFolder } from './kit-files.ts'
import { findTypeMistakes } from './type-check-alone.ts'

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
      copiesFolder: kitFolder,
      configFile: requireInExpoApp.resolve('expo/tsconfig.base'),
      names: listPublishedNames(),
    })

    expect(mistakes).toEqual([])
  },
  CHECKS_EVERY_CONTROL_WITHIN,
)
