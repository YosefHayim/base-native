import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

import { expect, test } from 'vitest'

const kitFolder = fileURLToPath(new URL('.', import.meta.url))

function readModalSettings(fileName) {
  const source = readFileSync(`${kitFolder}${fileName}`, 'utf8')
  const [, partAfterModal] = source.split('<Modal\n')
  const [settings] = partAfterModal.split('>\n')

  return settings
}

test.each(['sheet-content.tsx', 'dialog.tsx'])(
  'the dark cover of %s reaches under both bars of an Android phone',
  function coversTheScreen(fileName) {
    const settings = readModalSettings(fileName)

    expect(settings).toContain('navigationBarTranslucent')
    expect(settings).toContain('statusBarTranslucent')
  },
)
