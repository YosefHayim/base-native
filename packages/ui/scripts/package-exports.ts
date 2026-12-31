// Writes what an app can import from the package, in package.json. A copied
// component imports its parts from there, so each of them needs a line.
//
// The names people use are written by hand. The parts are found here:
// pnpm --filter touchmade exports
import { readFileSync, writeFileSync } from 'node:fs'
import { basename, dirname, join, relative, sep } from 'node:path'
import { fileURLToPath, URL } from 'node:url'

import {
  listPublishedNames,
  PRESS_MOVEMENTS,
  writePackagePath,
} from '../command/component-copies.ts'
import {
  findComponentFile,
  listOwnFiles,
  listRelativeImports,
} from '../command/component-files.ts'

const kitFolder = fileURLToPath(new URL('..', import.meta.url))
const sourceDirectory = fileURLToPath(new URL('../src', import.meta.url))
const packageFile = fileURLToPath(new URL('../package.json', import.meta.url))

const PARTS = './parts/'

// People add these too, so the files that they import have to be shared as well.
const PARTS_PEOPLE_ADD = ['moving-number']

const ICONS = {
  './icons/*': './src/icons/single/*-glyph.tsx',
  './moving-icons/*': './src/icons/moving/*-moving.tsx',
}

function writePath(filePath: string) {
  return `./${relative(kitFolder, filePath).split(sep).join('/')}`
}

// Metro leaves out the ending ".web" of a file in a package, so the package has
// to say which file is for the web.
function describeFile(name: string) {
  const file = findComponentFile(name, sourceDirectory)
  const webFile = listOwnFiles(sourceDirectory, name).find(function isForTheWeb(
    version: string,
  ) {
    return version.includes('.web.')
  })

  if (webFile == null) {
    return writePath(file)
  }

  return {
    browser: writePath(webFile),
    'react-native': writePath(file),
    default: writePath(webFile),
  }
}

export function listExports() {
  const names = listPublishedNames()

  const importedParts = [...names, ...PARTS_PEOPLE_ADD]
    .flatMap(function listImported(name: string) {
      const file = findComponentFile(name, sourceDirectory)

      return listRelativeImports(file).map(function findPart(importPath) {
        return writePackagePath(join(dirname(file), importPath))
      })
    })
    .filter(function isPart(packagePath: string) {
      return packagePath.startsWith('touchmade/parts/')
    })
    .map(function readName(packagePath: string) {
      return basename(packagePath)
    })
  const partNames = [...new Set(importedParts)].sort()

  const namedFiles = names.map(function describeName(name: string) {
    return [`./${name}`, describeFile(name)]
  })
  const partFiles = partNames.map(function describePart(name: string) {
    return [`${PARTS}${name}`, describeFile(name)]
  })

  const movementFiles = PRESS_MOVEMENTS.map(function describeMovement(
    name: string,
  ) {
    return [`./press-movements/${name}`, describeFile(name)]
  })

  return {
    '.': './src/design/touchmade.ts',
    ...Object.fromEntries([...namedFiles, ...partFiles, ...movementFiles]),
    ...ICONS,
  }
}

function writeExports() {
  const details = JSON.parse(readFileSync(packageFile, 'utf8'))

  details.exports = listExports()
  writeFileSync(packageFile, `${JSON.stringify(details, null, 2)}\n`)
}

if (process.argv[1] == fileURLToPath(import.meta.url)) {
  writeExports()
}
