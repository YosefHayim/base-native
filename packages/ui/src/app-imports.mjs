// Finds what the imports of an app lead to, and writes them for the new places.
import { existsSync, readdirSync, statSync } from 'node:fs'
import { createRequire } from 'node:module'
import {
  basename,
  dirname,
  join,
  normalize,
  relative,
  resolve,
  sep,
} from 'node:path'

import { listFoldersUpwards, readJson, readPackageName } from './app-files.mjs'

export const QUOTES = ["'", '"', '`']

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
  '.d.ts',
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

// "@/components/ui/button.tsx" imports "button".
export function readImportedName(path) {
  return basename(path).split('.')[0]
}

function dropEnding(path, ending) {
  return path.slice(0, path.length - ending.length)
}

// Every way to write an old place: ".../button.tsx", ".../button", ".../button.js".
export function listWaysToWrite(oldPlace) {
  const withoutEnding = ENDINGS_AN_IMPORT_LEAVES_OUT.filter(
    function hasEnding(ending) {
      return ending != '' && oldPlace.endsWith(ending)
    },
  ).map(function writeWithout(ending) {
    return dropEnding(oldPlace, ending)
  })

  return [
    oldPlace,
    ...withoutEnding,
    ...withoutEnding.map(function addEnding(path) {
      return `${path}.js`
    }),
  ]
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

// "." and ".." are words like any, except where something is imported.
function isImportOfAFolder({ text, start }, code) {
  const codeBefore = code.slice(0, start - 1).trimEnd()

  return (
    (text == '.' || text == '..') &&
    ['from', 'import', 'require('].some(function comesBefore(word) {
      return codeBefore.endsWith(word)
    })
  )
}

// A picture in several sizes: "./icon.png" also means "icon@2x.png".
function isPictureInSizes(path) {
  const [name] = basename(path).split('.')

  return (
    existsSync(dirname(path)) &&
    readdirSync(dirname(path)).some(function isOneSize(fileName) {
      return fileName.startsWith(`${name}@`)
    })
  )
}

export function leadsToAFile(path) {
  const paths = [path, join(path, 'index')]

  if (path.endsWith('.js')) {
    paths.push(dropEnding(path, '.js'))
  }

  const isCode = paths.some(function isThere(possiblePath) {
    return ENDINGS_AN_IMPORT_LEAVES_OUT.some(function hasEnding(ending) {
      return isFile(`${possiblePath}${ending}`)
    })
  })

  return isCode || isPictureInSizes(path)
}

export function isInstalled(text, folder) {
  const [scope, name] = text.split('/')
  const packageName = text.startsWith('@') ? join(scope, name ?? '') : scope

  return listFoldersUpwards(folder).some(function hasPackage(above) {
    const { dependencies, devDependencies } =
      readJson(join(above, 'package.json')) ?? {}
    const isListed = packageName in { ...dependencies, ...devDependencies }

    return isListed || existsSync(join(above, 'node_modules', packageName))
  })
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

// What a path has to be after the move. Null when it stays as it is.
function correctPath(part, move) {
  const { file, newFile, code, newPlaces, oldPaths, readShortcuts } = move
  const folder = dirname(file)
  const newFolder = dirname(newFile)

  if (
    part.text.includes('/') == false &&
    isImportOfAFolder(part, code) == false
  ) {
    return null
  }

  const unfinished = splitUnfinishedPath(part.text)

  if (unfinished != null) {
    const { folderPath, rest } = unfinished
    const placeOfFolder = resolve(folder, folderPath)
    const hasToChange =
      newFolder != folder && isRelative(folderPath) && existsSync(placeOfFolder)

    if (hasToChange) {
      return `${writeRelativeImport(newFolder, placeOfFolder)}${rest}`
    }

    return null
  }

  const meantPaths = listMeantPaths(part.text, { folder, readShortcuts })
  const leadsToOldPlace = meantPaths.some(function isOldPath({ path }) {
    return oldPaths.has(path)
  })

  // Asking the disk about every path would take minutes in a large app.
  if (newFolder == folder && leadsToOldPlace == false) {
    return null
  }

  for (const { path, shortcut } of meantPaths) {
    let place = findPlace(path, newPlaces)

    if (place == null && isPictureInSizes(path)) {
      place = path
    }

    if (place != null) {
      return writePath({ place, path, shortcut, folder, newFolder })
    }
  }

  return null
}

function writePath({ place, path, shortcut, folder, newFolder }) {
  const staysRight = place == path && (newFolder == folder || shortcut != null)

  if (staysRight) {
    return null
  }

  if (shortcut == null) {
    return writeRelativeImport(newFolder, place)
  }

  return writeWithShortcut(place, shortcut)
}

// The code of one file after the move. It changes every path between quotes that
// leads to a moved file, whatever stands before it.
export function correctPaths(move) {
  const partsFromTheEnd = listQuotedParts(move.code).sort(
    function putLastFirst(first, second) {
      return second.start - first.start
    },
  )
  let correctedCode = move.code

  for (const part of partsFromTheEnd) {
    const correctedPath = correctPath(part, move)

    if (correctedPath != null) {
      const codeBefore = correctedCode.slice(0, part.start)
      const codeAfter = correctedCode.slice(part.start + part.text.length)

      correctedCode = `${codeBefore}${correctedPath}${codeAfter}`
    }
  }

  return correctedCode
}
