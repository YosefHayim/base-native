import { describe, expect, test } from 'vitest'

import { pickAvatarColors } from './avatar-drawing-colors'
import { readFormsChoices } from './avatar-forms-choices'

function tellsPeopleApart() {
  const looks = new Set<string>()

  for (const personNumber of Array(200).keys()) {
    const personName = `Person ${personNumber}`
    const colors = pickAvatarColors(personName)
    const choices = readFormsChoices(personName)

    looks.add(JSON.stringify([colors, choices]))
  }

  expect(looks.size).toBeGreaterThan(197)
}

describe('the forms drawing of a person', function describeForms() {
  test('200 people almost never share a drawing', tellsPeopleApart)
})
