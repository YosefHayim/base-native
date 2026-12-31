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

// "./icons/*" stands for one file for each icon, so an icon has to have its file.
function isPublishedIcon(path: string) {
  if (path.startsWith('./icons/') == false) {
    return false
  }

  const iconName = path.replace('./icons/', '')
  const iconFile = kit.exports['./icons/*'].replace('*', iconName)

  return ts.sys.fileExists(`../../packages/ui/${iconFile}`)
}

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
    return (
      publishedPaths.includes(path) == false && isPublishedIcon(path) == false
    )
  })

  expect(shownImports.length).toBeGreaterThan(0)
  expect(missingImports).toEqual([])
})
