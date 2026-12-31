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

test('every import that a page shows exists in the package', function findsMissingImports() {
  const publishedPaths = Object.keys(kit.exports)
  const wordFiles = ts.sys.readDirectory(wordsFolder, ['.json'])

  const shownImports = wordFiles.flatMap(function listInFile(filePath) {
    const text = ts.sys.readFile(filePath) ?? ''

    return listImportedNames(text).map(function noteFile(name) {
      return { page: basename(filePath), path: `./${name}` }
    })
  })

  const missingImports = shownImports.filter(function isMissing({ path }) {
    return publishedPaths.includes(path) == false
  })

  expect(shownImports.length).toBeGreaterThan(0)
  expect(missingImports).toEqual([])
})
