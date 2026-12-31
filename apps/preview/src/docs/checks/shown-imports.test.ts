import ts from 'typescript'
import { expect, test } from 'vitest'
import kit from '../../../../../packages/ui/package.json'

// Words and code samples are in JSON, in "copy" and beside the pages.
const sourceFolder = 'src'
const IMPORT_START = "from 'touchmade/"

// The names of the package that a text imports, such as `slider`.
function listImportedNames(text: string) {
  // A sample with double quotes is written as \" in JSON.
  const textWithOneKindOfQuote = text.replaceAll('\\"', "'")
  const [, ...afterImports] = textWithOneKindOfQuote.split(IMPORT_START)

  return afterImports.map(function readName(afterImport) {
    const [name] = afterImport.split("'")

    return name
  })
}

const kitFolder = '../../packages/ui'

// One line of the package, such as "./moving-icons/*", stands for many files.
// There "./moving-icons/bell" exists only when the file of the bell does.
const linesForManyFiles = [
  { start: './icons/', files: kit.exports['./icons/*'] },
  { start: './moving-icons/', files: kit.exports['./moving-icons/*'] },
]

function isOneOfManyFiles(path: string) {
  return linesForManyFiles.some(function hasTheFile({ start, files }) {
    if (path.startsWith(start) == false) {
      return false
    }

    const file = files.replace('*', path.replace(start, ''))

    return ts.sys.fileExists(`${kitFolder}/${file}`)
  })
}

test('one line for many files lets through only what is there', function knowsTheIcons() {
  expect(isOneOfManyFiles('./moving-icons/bell')).toBe(true)
  expect(isOneOfManyFiles('./moving-icons/unicorn')).toBe(false)
})

test('every import that a page shows exists in the package', function findsMissingImports() {
  const publishedPaths = Object.keys(kit.exports)
  const wordFiles = ts.sys.readDirectory(sourceFolder, ['.json'])

  const shownImports = wordFiles.flatMap(function listInFile(filePath) {
    const text = ts.sys.readFile(filePath) ?? ''

    return listImportedNames(text).map(function noteFile(name) {
      return { file: filePath, path: `./${name}` }
    })
  })

  const missingImports = shownImports.filter(function isMissing({ path }) {
    return publishedPaths.includes(path) == false && !isOneOfManyFiles(path)
  })

  expect(shownImports.length).toBeGreaterThan(0)
  expect(missingImports).toEqual([])
})
