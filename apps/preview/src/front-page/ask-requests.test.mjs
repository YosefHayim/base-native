import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

import words from './words.json'

const kitAddress = new URL(
  '../../../../packages/ui/package.json',
  import.meta.url,
)

describe('the example requests', function describeRequests() {
  it('show only commands that add a real component', function checkCommands() {
    const kit = JSON.parse(readFileSync(kitAddress, 'utf8'))
    const unknownParts = words.ask.requests.filter(function isUnknown({
      part,
    }) {
      return kit.exports[`./${part}`] == null
    })

    expect(unknownParts).toEqual([])
  })
})
