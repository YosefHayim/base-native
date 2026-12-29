import ts from 'typescript'
import { expect, test } from 'vitest'
import copy from '@/copy/getting-started.json'
import { writeWithComponentCount } from '@/docs/catalogue/catalogue'
import componentFacts from '@/docs/catalogue/component-facts.json'
import kit from '../../../../../packages/ui/package.json'

const pagesFolder = 'src/app/(docs)/components'

test('the site says how many components have a page of their own', function countsRealPages() {
  const componentPages = ts.sys
    .readDirectory(pagesFolder)
    .filter(function isComponentPage(filePath) {
      return filePath.endsWith('/index.tsx') == false
    })

  const sentence = writeWithComponentCount('{count} components')

  expect(sentence).toBe(`${componentPages.length} components`)
})

test('npm says the same number as the site', function countsTheSameOnNpm() {
  const sentence = writeWithComponentCount('{count} components')

  expect(kit.description).toContain(` ${sentence},`)
})

test('the first steps say how many components need no other package', function countsStandaloneComponents() {
  const components = Object.values(componentFacts.byInstallCommand)
  const standaloneComponents = components.filter(function needsNothing({
    needsSvg,
  }) {
    return needsSvg == false
  })

  expect(copy.needsLine).toContain(
    ` ${standaloneComponents.length} of the ${components.length} components need nothing else.`,
  )
})
