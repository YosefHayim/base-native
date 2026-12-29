// Finds what the imports of an app lead to, and writes them for the new places.
import { existsSync, statSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join, normalize, relative, resolve, sep } from 'node:path'

import { listFoldersUpwards, readJson, readPackageName } from './app-files.mjs'

const QUOTES = ["'", '"', '`']

export const ENDINGS_AN_IMPORT_LEAVES_OUT = [
  '',
  '.tsx',
  '.ts',
  '.web.tsx',
  '.web.ts',
  '.native.tsx',
  '.native.ts',
  '.ios.tsx',
  '.ios.ts',
  '.android.tsx',
  '.android.ts',
  '.jsx',
  '.js',
  '.json',
]

const WORDS_BEFORE_AN_IMPORT = [
  'from',
  'import',
  'module',
  'import(',
  'require(',
  'resolve(',
  'context(',
  'glob(',
  'mock(',
  'Mock(',
  'requireActual(',
]

// What stands between two quotes of the same kind, and where it starts. A path
// is never longer than its line.
export function listQuotedParts(code) {
  return QUOTES.flatMap(function listBetween(quote) {
    const parts = []
    let start = 0

    for (const text of code.split(quote)) {
      if (start > 0 && text != '' && text.includes('\n') == false) {
        parts.push({ start, text })
      }

      start += text.length + quote.length
    }

    return parts
  })
}

function isRelative(text) {
  return (
    text == '.' ||
    text == '..' ||
    text.startsWith('./') ||
    text.startsWith('../')
  )
}

function dropEnding(path, ending) {
  return path.slice(0, path.length - ending.length)
}

function isFile(path) {
  return existsSync(path) && statSync(path).isFile()
}

// The place where an import has to lead, written like the import: "ui/button"
// becomes "ui/buttons/button". Null when it leads nowhere.
export function findPlace(path, newPlaces) {
  for (const ending of ENDINGS_AN_IMPORT_LEAVES_OUT) {
    const file = `${path}${ending}`

    if (newPlaces.has(file)) {
      return dropEnding(newPlaces.get(file), ending)
    }

    if (isFile(file)) {
      return path
    }
  }

  // TypeScript can also write "./button.js" for button.tsx.
  if (path.endsWith('.js')) {
    const place = findPlace(dropEnding(path, '.js'), newPlaces)

    if (place != null) {
      return `${place}.js`
    }
  }

  // A folder with an index file.
  if (existsSync(path)) {
    return path
  }

  return null
}

function writeRelativeImport(folder, path) {
  const importPath = relative(folder, path).split(sep).join('/')

  if (isRelative(importPath)) {
    return importPath
  }

  return `./${importPath}`
}

// The TypeScript of the app reads its settings, with comments and "extends".
function findTypeScript(appRoot) {
  try {
    const typescript = createRequire(join(appRoot, 'package.json'))(
      'typescript',
    )

    if (typescript.parseJsonConfigFileContent == null) {
      return null
    }

    return typescript
  } catch {
    return null
  }
}

function readCompilerOptions(settingsFile, typescript) {
  const folder = dirname(settingsFile)

  if (typescript == null) {
    return {
      ...readJson(settingsFile)?.compilerOptions,
      pathsBasePath: folder,
    }
  }

  const { config } = typescript.readConfigFile(
    settingsFile,
    typescript.sys.readFile,
  )
  const settingsOnly = {
    ...typescript.sys,
    readDirectory: function listNoFiles() {
      return []
    },
  }
  const { options } = typescript.parseJsonConfigFileContent(
    config ?? {},
    settingsOnly,
    folder,
  )

  return options
}

// "@/*": "/app/src/*" becomes two pairs: what stands before and after the star.
function writeShortcut(name, target) {
  const [nameStart, nameEnd] = name.split('*')
  const [targetStart, targetEnd] = target.split('*')

  return {
    nameStart,
    nameEnd: nameEnd ?? '',
    targetStart,
    targetEnd: targetEnd ?? '',
    isWholeName: nameEnd == null,
  }
}

function listShortcutsOfSettings(settingsFile, typescript) {
  const { paths, baseUrl, pathsBasePath } = readCompilerOptions(
    settingsFile,
    typescript,
  )
  const folder = resolve(pathsBasePath ?? dirname(settingsFile), baseUrl ?? '.')
  const shortcuts = Object.entries(paths ?? {}).flatMap(function readTargets([
    name,
    targets,
  ]) {
    return targets.map(function readTarget(target) {
      return writeShortcut(name, join(folder, target))
    })
  })

  if (baseUrl != null) {
    shortcuts.push(writeShortcut('*', join(folder, '*')))
  }

  return shortcuts
}

// "imports" of a package.json, and the package's own name.
function listShortcutsOfPackage(folder) {
  const { name, imports } = readJson(join(folder, 'package.json')) ?? {}
  const shortcuts = Object.entries(imports ?? {})
    .filter(function isPlainPath([, target]) {
      return typeof target == 'string'
    })
    .map(function readImport([shortName, target]) {
      return writeShortcut(shortName, join(folder, target))
    })

  if (name != null) {
    shortcuts.push(writeShortcut(`${name}/*`, join(folder, '*')))
  }

  return shortcuts
}

// Gives a function that lists the shortcuts of a folder, such as "@/". The
// nearest settings above a file count, and the name of this app counts everywhere.
export function createShortcutReader(appRoot) {
  const typescript = findTypeScript(appRoot)
  const appName = readPackageName(appRoot)
  const known = new Map()

  function readShortcuts(folder) {
    if (known.has(folder)) {
      return known.get(folder)
    }

    const foldersUpwards = listFoldersUpwards(folder)
    const shortcuts = []
    const settingsFile = foldersUpwards
      .flatMap(function listSettings(above) {
        return [join(above, 'tsconfig.json'), join(above, 'jsconfig.json')]
      })
      .find(existsSync)
    const packageFolder = foldersUpwards.find(function hasPackage(above) {
      return existsSync(join(above, 'package.json'))
    })

    if (settingsFile != null) {
      shortcuts.push(...listShortcutsOfSettings(settingsFile, typescript))
    }

    if (packageFolder != null) {
      shortcuts.push(...listShortcutsOfPackage(packageFolder))
    }

    if (appName != null && packageFolder != appRoot) {
      shortcuts.push(writeShortcut(`${appName}/*`, join(appRoot, '*')))
    }

    // Like TypeScript: the longest beginning wins.
    shortcuts.sort(function putLongestFirst(first, second) {
      return second.nameStart.length - first.nameStart.length
    })
    known.set(folder, shortcuts)

    return shortcuts
  }

  return readShortcuts
}

function fitsShortcut(text, shortcut) {
  if (shortcut.isWholeName) {
    return text == shortcut.nameStart
  }

  return (
    text.length >= shortcut.nameStart.length + shortcut.nameEnd.length &&
    text.startsWith(shortcut.nameStart) &&
    text.endsWith(shortcut.nameEnd)
  )
}

function openShortcut(text, { nameStart, nameEnd, targetStart, targetEnd }) {
  const middle = dropEnding(text.slice(nameStart.length), nameEnd)

  return normalize(`${targetStart}${middle}${targetEnd}`)
}

// Null when no name of this shortcut leads to the new place.
function writeWithShortcut(place, shortcut) {
  const isReachable =
    shortcut.isWholeName == false &&
    place.startsWith(shortcut.targetStart) &&
    place.endsWith(shortcut.targetEnd)

  if (isReachable == false) {
    return null
  }

  const middle = dropEnding(
    place.slice(shortcut.targetStart.length),
    shortcut.targetEnd,
  )

  return `${shortcut.nameStart}${middle.split(sep).join('/')}${shortcut.nameEnd}`
}

// Every place on the disk that an import can mean, the likeliest first.
export function listMeantPaths(text, { folder, readShortcuts }) {
  if (isRelative(text)) {
    return [{ path: resolve(folder, text), shortcut: null }]
  }

  return readShortcuts(folder)
    .filter(function fits(shortcut) {
      return fitsShortcut(text, shortcut)
    })
    .map(function open(shortcut) {
      return { path: openShortcut(text, shortcut), shortcut }
    })
}

function isImportPlace(code, start) {
  const codeBefore = code.slice(Math.max(0, start - 30), start - 1).trimEnd()

  return WORDS_BEFORE_AN_IMPORT.some(function comesBefore(word) {
    return codeBefore.endsWith(word)
  })
}

function isInstalled(text, folder) {
  const [scope, name] = text.split('/')
  const packageName = text.startsWith('@') ? join(scope, name ?? '') : scope

  return listFoldersUpwards(folder).some(function hasPackage(above) {
    return existsSync(join(above, 'node_modules', packageName))
  })
}

// An import such as "~ui/button", whose shortcut only another tool knows.
function isUnknownWayToMovedFile(text, { folder, movedNames }) {
  const names = text.split('/')

  return (
    names.length > 1 &&
    isRelative(text) == false &&
    movedNames.has(names.at(-1).split('.')[0]) &&
    isInstalled(text, folder) == false
  )
}

// `./images/${name}.png` and './images/' + name: the folder, and the rest.
function splitUnfinishedPath(text) {
  const knownPart = text.split('${')[0]

  if (knownPart == text && text.endsWith('/') == false) {
    return null
  }

  const end = knownPart.lastIndexOf('/')

  if (end == -1) {
    return null
  }

  return { folderPath: text.slice(0, end), rest: text.slice(end) }
}

// What an import has to be after the move: { text } when it changes, { isLost }
// when only a person can correct it, and null when it stays right.
function correctImport(part, move) {
  const { file, newFile, code, newPlaces, movedNames, componentsFolder } = move
  const folder = dirname(file)
  const newFolder = dirname(newFile)
  const isImport = isImportPlace(code, part.start)
  const wayToFolder = { folder, readShortcuts: move.readShortcuts }

  // A word such as "button" or "." is only a path where something is imported.
  if (
    isImport == false &&
    part.text.startsWith('./') == false &&
    part.text.startsWith('../') == false
  ) {
    return null
  }

  const unfinished = splitUnfinishedPath(part.text)

  if (unfinished != null) {
    if (isImport == false) {
      return null
    }

    const [meant] = listMeantPaths(unfinished.folderPath, wayToFolder)

    if (meant?.path == componentsFolder) {
      return { isLost: true }
    }

    if (meant == null || meant.shortcut != null || newFolder == folder) {
      return null
    }

    const newFolderPath = writeRelativeImport(newFolder, meant.path)

    return { text: `${newFolderPath}${unfinished.rest}` }
  }

  for (const { path, shortcut } of listMeantPaths(part.text, wayToFolder)) {
    let place = findPlace(path, newPlaces)

    // It led nowhere that is known here, such as a picture in three sizes. From
    // the new folder it has to lead to the same place.
    if (place == null && shortcut == null && isImport) {
      place = path
    }

    if (place != null) {
      return writeImport({ place, path, shortcut, folder, newFolder })
    }
  }

  const isLost =
    isImport && isUnknownWayToMovedFile(part.text, { folder, movedNames })

  if (isLost) {
    return { isLost }
  }

  return null
}

function writeImport({ place, path, shortcut, folder, newFolder }) {
  const staysRight = place == path && (newFolder == folder || shortcut != null)

  if (staysRight) {
    return null
  }

  if (shortcut == null) {
    return { text: writeRelativeImport(newFolder, place) }
  }

  const text = writeWithShortcut(place, shortcut)

  if (text == null) {
    return { isLost: true }
  }

  return { text }
}

function countLine(code, start) {
  return code.slice(0, start).split('\n').length
}

// The imports of moved files in a file that is never changed, such as one of
// another package, or the settings of a tool.
export function listImportsOfMovedFiles({
  file,
  code,
  newPlaces,
  componentsFolder,
  readShortcuts,
}) {
  const folder = dirname(file)

  return listQuotedParts(code)
    .filter(function leadsToAMovedFile({ start, text }) {
      const isPath =
        isRelative(text) || isImportPlace(code, start) || file.endsWith('.json')

      if (isPath == false || text.includes('/') == false) {
        return false
      }

      const unfinished = splitUnfinishedPath(text)
      const wayToFolder = { folder, readShortcuts }

      if (unfinished != null) {
        return listMeantPaths(unfinished.folderPath, wayToFolder).some(
          function isComponentsFolder({ path }) {
            return path == componentsFolder
          },
        )
      }

      const meantPaths = listMeantPaths(text, wayToFolder)

      // Settings also write "components/ui/button.tsx", without a beginning.
      if (file.endsWith('.json')) {
        meantPaths.push({ path: resolve(folder, text) })
      }

      return meantPaths.some(function isMoved({ path }) {
        const place = findPlace(path, newPlaces)

        return place != null && place != path
      })
    })
    .map(function describe({ start, text }) {
      return { file, line: countLine(code, start), text }
    })
}

// The code of one file after the move, and the imports only a person can correct,
// as { file, line, text }.
export function correctImports(move) {
  const lostImports = []
  let correctedCode = move.code

  const partsFromTheEnd = listQuotedParts(move.code).sort(
    function putLastFirst(first, second) {
      return second.start - first.start
    },
  )

  for (const part of partsFromTheEnd) {
    const correction = correctImport(part, move)

    if (correction?.isLost) {
      lostImports.unshift({
        file: move.newFile,
        line: countLine(move.code, part.start),
        text: part.text,
      })
    } else if (correction != null) {
      const codeBefore = correctedCode.slice(0, part.start)
      const codeAfter = correctedCode.slice(part.start + part.text.length)

      correctedCode = `${codeBefore}${correction.text}${codeAfter}`
    }
  }

  return { correctedCode, lostImports }
}
