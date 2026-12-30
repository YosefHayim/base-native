import ts from 'typescript'
import { expect, test } from 'vitest'
import copy from '@/copy/getting-started.json'
import {
  catalogueEntries,
  writeWithComponentCount,
} from '@/docs/catalogue/catalogue'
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

// The pages at the tag v3.0.0. None went away, and two only got a new name.
const COMPONENTS_IN_3_0_0 = 292

function readNewComponentsOfVersion(versionChanges: string): string[] {
  const [, afterHeading = ''] = versionChanges.split('\n### New components\n')
  const [section = ''] = afterHeading.split('\n### ')

  const groups = section.split('\n').filter(function isGroup(line) {
    return line.startsWith('- ')
  })

  return groups.flatMap(function listNames(group) {
    const [, names = ''] = group.split(': ')

    return names.split(', ')
  })
}

function readVersionsWithNewComponents(): string[] {
  const changelog = ts.sys.readFile('../../packages/ui/CHANGELOG.md') ?? ''
  const versions = changelog.split('\n## ')

  return versions.filter(function hasNewComponents(versionChanges) {
    return versionChanges.includes('\n### New components\n')
  })
}

test('the list of changes names every component since 3.0.0', function namesNewComponents() {
  const newNames = readVersionsWithNewComponents().flatMap(
    readNewComponentsOfVersion,
  )
  const newCount = catalogueEntries.length - COMPONENTS_IN_3_0_0

  expect(new Set(newNames).size).toBe(newCount)
  expect(newNames).toHaveLength(newCount)
})

test('every version counts the new components that it names', function countsNewComponents() {
  for (const versionChanges of readVersionsWithNewComponents()) {
    const newNames = readNewComponentsOfVersion(versionChanges)

    expect(versionChanges).toContain(`\n${newNames.length} new components, `)
  }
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
