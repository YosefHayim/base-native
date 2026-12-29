// Until version 3 every file lay directly in components/ui. Since version 4 the
// files lie in folders. This moves the files of an app into them, with
// everything somebody changed in them, and corrects the imports.
import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  renameSync,
  statSync,
  writeFileSync,
} from 'node:fs'
import { basename, dirname, extname, join, relative, sep } from 'node:path'

import { listComponentFiles, listComponentFolders } from './component-files.mjs'

const CODE_ENDINGS = ['.ts', '.tsx', '.js', '.jsx', '.mjs']
const ENDINGS_AN_IMPORT_LEAVES_OUT = ['', '.tsx', '.ts', '.web.tsx', '.web.ts']
const FOLDERS_WITHOUT_OWN_CODE = ['node_modules', 'ios', 'android', 'dist']

// The path of every file that this version copies, such as "buttons/button.tsx".
function listKitPaths(sourceDirectory) {
  return listComponentFolders(sourceDirectory)
    .flatMap(function listPaths(folder) {
      return readdirSync(join(sourceDirectory, folder)).map(
        function addFolder(fileName) {
          return join(folder, fileName)
        },
      )
    })
    .filter(function isShipped(path) {
      const isCode = path.endsWith('.ts') || path.endsWith('.tsx')

      return isCode && path.includes('.test.') == false
    })
}

// The files beside this one that it imports as "./text", also for the web.
function listImportedNeighbours(file) {
  const code = readFileSync(file, 'utf8')

  return [...code.split("'"), ...code.split('"')]
    .filter(function isNeighbour(part) {
      return part.startsWith('./')
    })
    .flatMap(function listFiles(importPath) {
      return ENDINGS_AN_IMPORT_LEAVES_OUT.map(function addEnding(ending) {
        return join(dirname(file), `${importPath}${ending}`)
      })
    })
}

// Finds what lies directly in components/ui under the name of a file of the kit.
// An app can have such a file of its own, like the collapsible.tsx of a new Expo
// app. A file of Touchmade imports its neighbours, or they import it.
export function findOldFiles(sourceDirectory, destinationDirectory) {
  const newPlaces = new Map()

  for (const path of listKitPaths(sourceDirectory)) {
    const oldPlace = join(destinationDirectory, basename(path))

    if (existsSync(oldPlace)) {
      newPlaces.set(oldPlace, join(destinationDirectory, path))
    }
  }

  const filesOfTouchmade = new Set()

  for (const oldPlace of newPlaces.keys()) {
    for (const neighbour of listImportedNeighbours(oldPlace)) {
      if (newPlaces.has(neighbour)) {
        filesOfTouchmade.add(oldPlace)
        filesOfTouchmade.add(neighbour)
      }
    }
  }

  const filesOfTheApp = [...newPlaces.keys()].filter(
    function isNotFromTouchmade(oldPlace) {
      return filesOfTouchmade.has(oldPlace) == false
    },
  )

  for (const fileOfTheApp of filesOfTheApp) {
    newPlaces.delete(fileOfTheApp)
  }

  return { newPlaces, filesOfTheApp }
}

// What already lies directly in components/ui under the name of a file that
// these components bring: files of an older version, and files of the app.
export function findSameNames({
  names,
  sourceDirectory,
  destinationDirectory,
}) {
  const neededNames = names
    .flatMap(function listFiles(name) {
      return listComponentFiles(sourceDirectory, name)
    })
    .map(function readFileName(filePath) {
      return basename(filePath)
    })

  function isNeeded(filePath) {
    return neededNames.includes(basename(filePath))
  }

  const { newPlaces, filesOfTheApp } = findOldFiles(
    sourceDirectory,
    destinationDirectory,
  )

  return {
    oldCopies: [...newPlaces.keys()].filter(isNeeded),
    filesOfTheApp: filesOfTheApp.filter(isNeeded),
  }
}

function listAppFiles(directory) {
  const entries = readdirSync(directory, { withFileTypes: true })

  return entries.flatMap(function listFiles(entry) {
    const path = join(directory, entry.name)

    if (entry.isDirectory()) {
      const isSkipped =
        entry.name.startsWith('.') ||
        FOLDERS_WITHOUT_OWN_CODE.includes(entry.name)

      if (isSkipped) {
        return []
      }

      return listAppFiles(path)
    }

    if (entry.isFile() && CODE_ENDINGS.includes(extname(entry.name))) {
      return [path]
    }

    return []
  })
}

// "./button" is the file "button.tsx" or "button.ts".
function findImportedFile(path) {
  for (const ending of ENDINGS_AN_IMPORT_LEAVES_OUT) {
    const file = `${path}${ending}`

    if (existsSync(file) && statSync(file).isFile()) {
      return { file, ending }
    }
  }

  return null
}

function dropEnding(path, ending) {
  return path.slice(0, path.length - ending.length)
}

function writeImportPath(fromFile, toPath) {
  const path = relative(dirname(fromFile), toPath).split(sep).join('/')

  if (path.startsWith('.')) {
    return path
  }

  return `./${path}`
}

function correctRelativePath(importPath, { oldPlace, newPlaces }) {
  const imported = findImportedFile(join(dirname(oldPlace), importPath))

  if (imported == null) {
    return importPath
  }

  const newPlace = newPlaces.get(oldPlace) ?? oldPlace
  const newImportedPlace = newPlaces.get(imported.file) ?? imported.file

  if (newPlace == oldPlace && newImportedPlace == imported.file) {
    return importPath
  }

  return writeImportPath(
    newPlace,
    dropEnding(newImportedPlace, imported.ending),
  )
}

// An app can also write "@/components/ui/button".
function correctShortcut(importPath, { destinationDirectory, newPlaces }) {
  const [start, name] = importPath.split('components/ui/')

  if (name == null) {
    return importPath
  }

  const imported = findImportedFile(join(destinationDirectory, name))
  const newPlace = newPlaces.get(imported?.file)

  if (newPlace == null) {
    return importPath
  }

  const path = relative(destinationDirectory, newPlace).split(sep).join('/')

  return `${start}components/ui/${dropEnding(path, imported.ending)}`
}

function correctImports(code, places) {
  function correctPart(part) {
    if (part.startsWith('./') || part.startsWith('../')) {
      return correctRelativePath(part, places)
    }

    return correctShortcut(part, places)
  }

  // Every path stands between two quotes of the same kind.
  let correctedCode = code

  for (const quote of ["'", '"']) {
    correctedCode = correctedCode.split(quote).map(correctPart).join(quote)
  }

  return correctedCode
}

export function moveOldFiles({ sourceDirectory, appDirectory }) {
  const destinationDirectory = join(appDirectory, 'components', 'ui')
  const { newPlaces } = findOldFiles(sourceDirectory, destinationDirectory)
  const filesInBothPlaces = [...newPlaces.keys()].filter(
    function isInBothPlaces(oldPlace) {
      return existsSync(newPlaces.get(oldPlace))
    },
  )

  // Nobody but the owner knows which of the two is the right one.
  if (filesInBothPlaces.length > 0 || newPlaces.size == 0) {
    return { moved: [], corrected: [], filesInBothPlaces }
  }

  const correctedFiles = listAppFiles(appDirectory)
    .map(function correctFile(oldPlace) {
      const code = readFileSync(oldPlace, 'utf8')
      const places = { oldPlace, newPlaces, destinationDirectory }

      return { oldPlace, code, correctedCode: correctImports(code, places) }
    })
    .filter(function isChanged({ code, correctedCode }) {
      return code != correctedCode
    })

  for (const { oldPlace, correctedCode } of correctedFiles) {
    writeFileSync(oldPlace, correctedCode)
  }

  for (const [oldPlace, newPlace] of newPlaces) {
    mkdirSync(dirname(newPlace), { recursive: true })
    renameSync(oldPlace, newPlace)
  }

  const corrected = correctedFiles
    .map(function readPlace({ oldPlace }) {
      return oldPlace
    })
    .filter(function isNotMoved(oldPlace) {
      return newPlaces.has(oldPlace) == false
    })

  return { moved: [...newPlaces.values()], corrected, filesInBothPlaces }
}
