import { readFileSync } from 'node:fs'
import { basename } from 'node:path'
import { describe, expect, test } from 'vitest'

import type { WrittenFile } from '../../../build-steps/catalogue-files.ts'
import {
  listComponentNames,
  listLeftoverPages,
  writeCatalogueFiles,
  writePages,
} from '../../../build-steps/catalogue-files.ts'

const HOW_TO_FIX =
  'Run `pnpm --filter preview facts` to write these files again'

const componentNames = listComponentNames()
const writtenFiles = writeCatalogueFiles(componentNames)

const namesWithoutButton = componentNames.filter(function isNotButton(name) {
  return name != 'button'
})

function readSavedFile(file: string) {
  try {
    return readFileSync(file, 'utf8')
  } catch {
    return null
  }
}

function findWrittenCode(files: readonly WrittenFile[], fileName: string) {
  const writtenFile = files.find(function hasName({ file }) {
    return basename(file) == fileName
  })

  return writtenFile?.code
}

function describeCatalogueFiles() {
  test('the pages and lists of the components are up to date', function areUpToDate() {
    const outdatedFiles = writtenFiles
      .filter(function isOutdated({ file, code }) {
        return readSavedFile(file) != code
      })
      .map(function readName({ file }) {
        return basename(file)
      })

    expect(outdatedFiles, HOW_TO_FIX).toEqual([])
  })

  test('no written page is left of a component that went away', function hasNoLeftovers() {
    expect(listLeftoverPages(componentNames), HOW_TO_FIX).toEqual([])
  })

  test('a component that leaves the list takes its page and its lines along', function leavesNothing() {
    const leftoverPages = listLeftoverPages(namesWithoutButton).map(
      function readName(file) {
        return basename(file)
      },
    )

    expect(leftoverPages).toEqual(['button.tsx'])

    for (const { file, code } of writeCatalogueFiles(namesWithoutButton)) {
      expect(code, file).not.toContain("'/components/button'")
    }
  })

  test('a page that was written by hand stays as it is', function keepsPagesByHand() {
    const namesWithoutDialog = componentNames.filter(
      function isNotDialog(name) {
        return name != 'dialog'
      },
    )

    expect(findWrittenCode(writtenFiles, 'dialog.tsx')).toBeUndefined()
    expect(listLeftoverPages(namesWithoutDialog)).toEqual([])
  })

  test('a component without its files is named, with the file it needs', function namesMissingFile() {
    function addWithoutFiles() {
      writeCatalogueFiles([...componentNames, 'component-without-files'])
    }

    expect(addWithoutFiles).toThrow(
      'The component component-without-files needs a file component-without-files-card-picture.tsx in a folder of src/docs/card-pictures.',
    )
  })

  test('a new screen asks for a page by hand, because no two are alike', function asksForPage() {
    function writePageOfNewScreen() {
      writePages(['new-screen'])
    }

    expect(writePageOfNewScreen).toThrow('Write the page of new-screen by hand')
  })

  test('the order of the menu changes nothing in the written files', function ignoresTheOrder() {
    const turnedNames = componentNames.toReversed()

    expect(writeCatalogueFiles(turnedNames)).toEqual(writtenFiles)
  })

  test('only a page with real answers shows them', function showsAnswers() {
    const showsThem = 'answers={copy.answers}'

    expect(findWrittenCode(writtenFiles, 'dial.tsx')).toContain(showsThem)
    expect(findWrittenCode(writtenFiles, 'button.tsx')).not.toContain(showsThem)
    // Its words have the answers of an assistant, which are something else.
    expect(
      findWrittenCode(writtenFiles, 'prompt-suggestions.tsx'),
    ).not.toContain(showsThem)
  })
}

describe(
  'files that follow from the list of components',
  describeCatalogueFiles,
)
