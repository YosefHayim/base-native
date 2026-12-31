import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

import words from './words.json'

const kitAddress = new URL(
  '../../../../packages/ui/package.json',
  import.meta.url,
)

describe('the commands on the front page', function describeRequests() {
  it('show only commands that add a real component', function checkCommands() {
    const kit = JSON.parse(readFileSync(kitAddress, 'utf8'))
    const requestedParts = words.ask.requests.map(function readPart({ part }) {
      return part
    })
    const chosenParts = words.first.parts.map(function readName({ name }) {
      return name
    })
    const commandParts = [words.command, words.coin.command].map(
      function readLastWord(command) {
        return command.split(' ').at(-1)
      },
    )
    const shownParts = [...requestedParts, ...chosenParts, ...commandParts]
    const unknownParts = shownParts.filter(function isUnknown(part) {
      return kit.exports[`./${part}`] == null
    })

    expect(unknownParts).toEqual([])
  })
})
