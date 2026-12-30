// Writes what an app can import from the package, in package.json. A copied
// component imports its parts from there, so each of them needs a line.
//
// The names people use are written by hand. The parts are found here:
// pnpm --filter touchmade exports
import { readFileSync, writeFileSync } from 'node:fs'
import { basename, dirname, relative, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

import {
  listRelativeImports,
  listVersions,
  pickComponentFile,
} from './src/component-files.mjs'

const kitFolder = fileURLToPath(new URL('.', import.meta.url))
const sourceDirectory = fileURLToPath(new URL('./src', import.meta.url))
const packageFile = fileURLToPath(new URL('./package.json', import.meta.url))

export const PARTS = './parts/'

function writePath(filePath) {
  return `./${relative(kitFolder, filePath).split(sep).join('/')}`
}

// Metro leaves out the ending ".web" of a file in a package, so the package has
// to say which file is for the web.
function describeFile(name) {
  const file = pickComponentFile(name, sourceDirectory)
  const webFile = listVersions(dirname(file), name).find(
    function isForTheWeb(version) {
      return version.includes('.web.')
    },
  )

  if (webFile == null) {
    return writePath(file)
  }

  return {
    browser: writePath(webFile),
    'react-native': writePath(file),
    default: writePath(webFile),
  }
}

export function listExports(earlierExports) {
  const names = Object.keys(earlierExports)
    .filter(function isNoPart(path) {
      return path.startsWith(PARTS) == false
    })
    .map(function dropFolder(path) {
      return path.replace('./', '')
    })

  const importedNames = names.flatMap(function listImported(name) {
    const file = pickComponentFile(name, sourceDirectory)

    return listRelativeImports(file).map(function readName(importPath) {
      return basename(importPath)
    })
  })
  const partNames = [...new Set(importedNames)]
    .filter(function isNoName(name) {
      return names.includes(name) == false
    })
    .sort()

  const namedFiles = names.map(function describeName(name) {
    return [`./${name}`, describeFile(name)]
  })
  const partFiles = partNames.map(function describePart(name) {
    return [`${PARTS}${name}`, describeFile(name)]
  })

  return Object.fromEntries([...namedFiles, ...partFiles])
}

function writeExports() {
  const details = JSON.parse(readFileSync(packageFile, 'utf8'))

  details.exports = listExports(details.exports)
  writeFileSync(packageFile, `${JSON.stringify(details, null, 2)}\n`)
}

if (process.argv[1] == fileURLToPath(import.meta.url)) {
  writeExports()
}
