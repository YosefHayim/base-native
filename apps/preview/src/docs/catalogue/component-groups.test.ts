import ts from 'typescript'
import { describe, expect, test } from 'vitest'
import { appFolder } from '@/docs/checks/list-type-problems'
import { componentLinks } from '@/docs/shell/docs-groups'
import { catalogueEntries } from './catalogue'
import { componentGroups } from './component-groups'

const pagesFolder = `${appFolder}/src/app/(docs)/components`

function listsEveryPageInExactlyOneGroup() {
  const pageHrefs = ts.sys
    .readDirectory(pagesFolder, ['.tsx'])
    .map(function readHref(filePath) {
      const name = filePath.replace(`${pagesFolder}/`, '').replace('.tsx', '')

      return `/components/${name}`
    })
    .filter(function leadsToOneComponent(href) {
      return href != '/components/index'
    })

  const groupedHrefs = catalogueEntries.map(function readHref({ href }) {
    return href
  })

  expect(groupedHrefs.toSorted()).toEqual(pageHrefs.toSorted())
}

function walksTheControlsInTheOrderOfTheMenu() {
  const firstGroup = componentGroups[0]
  const firstLink = componentLinks[0]

  expect(firstLink?.href).toBe(firstGroup?.components[0]?.href)
}

describe('component groups', function describeComponentGroups() {
  test(
    'lists the page of every control in exactly one group',
    listsEveryPageInExactlyOneGroup,
  )
  test(
    'walks the controls in the order of the menu',
    walksTheControlsInTheOrderOfTheMenu,
  )
})
