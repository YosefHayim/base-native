import { basename } from 'node:path'
import ts from 'typescript'
import { expect, test } from 'vitest'
import kit from '../../../../../packages/ui/package.json'

const wordsFolder = 'src/copy'
const IMPORT_START = "from 'touchmade/"

// The names of the package that a text imports, such as `slider`.
function listImportedNames(text: string) {
  const [, ...afterImports] = text.split(IMPORT_START)

  return afterImports.map(function readName(afterImport) {
    const [name] = afterImport.split("'")

    return name
  })
}

// "./icons/*" stands for one file for each icon, so an icon has to have its file.
function isPublished(path: string) {
  if (path.startsWith('./icons/')) {
    const iconName = path.replace('./icons/', '')
    const iconFile = kit.exports['./icons/*'].replace('*', iconName)

    return ts.sys.fileExists(`../../packages/ui/${iconFile}`)
  }

  return Object.keys(kit.exports).includes(path)
}

test('every import that a page shows exists in the package', function findsMissingImports() {
  const wordFiles = ts.sys.readDirectory(wordsFolder, ['.json'])

  const shownImports = wordFiles.flatMap(function listInFile(filePath) {
    const text = ts.sys.readFile(filePath) ?? ''

    return listImportedNames(text).map(function noteFile(name) {
      return { page: basename(filePath), path: `./${name}` }
    })
  })

  const missingImports = shownImports.filter(function isMissing({ path }) {
    return isPublished(path) == false
  })

  expect(shownImports.length).toBeGreaterThan(0)
  expect(missingImports).toEqual([])
})
