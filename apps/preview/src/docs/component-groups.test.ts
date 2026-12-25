import { describe, expect, test } from 'vitest'

import { catalogueEntries, pickLiveEntries } from './catalogue'
import { componentGroups } from './component-groups'
import { componentLinks } from './docs-groups'

function listsEveryControlInExactlyOneGroup() {
  const catalogueHrefs = pickLiveEntries(catalogueEntries).map(
    function readHref(entry) {
      return entry.href
    },
  )

  const groupedHrefs = componentGroups.flatMap(function readHrefs(group) {
    return group.hrefs
  })

  expect(groupedHrefs.toSorted()).toEqual(catalogueHrefs.toSorted())
}

function walksTheControlsInTheOrderOfTheMenu() {
  const firstGroup = componentGroups[0]
  const firstLink = componentLinks[0]

  expect(firstLink?.href).toBe(firstGroup?.hrefs[0])
}

describe('component groups', function describeComponentGroups() {
  test(
    'lists every control in exactly one group',
    listsEveryControlInExactlyOneGroup,
  )
  test(
    'walks the controls in the order of the menu',
    walksTheControlsInTheOrderOfTheMenu,
  )
})
