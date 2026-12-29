// The last step of a move. It reads the files as plain text, so it also finds an
// old place that is written in a way no other step knows.
import { existsSync, readFileSync } from 'node:fs'
import { basename, dirname, extname, join, resolve } from 'node:path'

import { listFoldersUpwards } from './app-files.mjs'
import {
  isInstalled,
  isRelative,
  leadsToAFile,
  listMeantPaths,
} from './app-imports.mjs'

const SIGNS_BETWEEN_PATHS = [
  "'",
  '"',
  '`',
  '(',
  ')',
  '<',
  '>',
  '{',
  '}',
  '[',
  ']',
  ',',
  ';',
  ':',
  '=',
  '?',
  '|',
  '\\',
  '\t',
  '\r',
]

const FIRST_SIGNS_OF_A_SHORTCUT = ['@', '~', '#', '$']

// Settings and texts can name a whole folder, which is still there.
const ENDINGS_OF_FILES_THAT_IMPORT = [
  '.ts',
  '.tsx',
  '.mts',
  '.cts',
  '.js',
  '.jsx',
  '.mjs',
  '.cjs',
  '.mdx',
]

function listWordsWithSlash(line) {
  let words = line

  for (const sign of SIGNS_BETWEEN_PATHS) {
    words = words.split(sign).join(' ')
  }

  const wordsWithSlash = words.split(' ').filter(function hasSlash(word) {
    return word.includes('/')
  })

  return new Set(wordsWithSlash)
}

// "/app/components/ui/Button.tsx" becomes "/app/components/ui/button". A Mac and
// Windows don't care about capitals.
function writeWithoutEnding(path) {
  const [name] = basename(path).split('.')

  return join(dirname(path), name).toLowerCase()
}

// Every line that still names an old place, as { file, line, text }. The files
// have to be moved already.
export function listLinesWithOldPlaces({ files, move, movedFiles }) {
  const oldPlaces = new Set(
    [...move.newPlaces.keys()].map(function readPlace(oldPlace) {
      return writeWithoutEnding(oldPlace)
    }),
  )
  const oldNames = new Set(
    [...oldPlaces].map(function readName(oldPlace) {
      return basename(oldPlace)
    }),
  )
  const old = { ...move, oldPlaces, oldNames, movedFiles }

  return files.flatMap(function readFile(file) {
    const lines = readFileSync(file, 'utf8').split('\n')

    return lines.flatMap(function readLine(line, position) {
      return [...listWordsWithSlash(line)]
        .filter(function isOld(word) {
          return namesOldPlace(word, file, old)
        })
        .map(function describe(word) {
          return { file, line: position + 1, text: word }
        })
    })
  })
}

function namesOldPlace(word, file, old) {
  const folder = dirname(file)
  const importedPaths = listMeantPaths(word, {
    folder,
    readShortcuts: old.readShortcuts,
  }).map(function readPath({ path }) {
    return path
  })
  const paths = [
    ...importedPaths,
    resolve(folder, word),
    resolve(findPackageFolder(folder), word),
  ]
  const [folderName, lastName] = word.toLowerCase().split('/').slice(-2)
  const canImport = ENDINGS_OF_FILES_THAT_IMPORT.includes(extname(file))

  function isOldFolder(path) {
    const pathWithoutSlash = join(path, '.').toLowerCase()

    return pathWithoutSlash == old.componentsFolder.toLowerCase()
  }

  function isOldPlace(path) {
    return old.oldPlaces.has(writeWithoutEnding(path))
  }

  // The rest is only known when the app runs, as in `components/ui/${name}`.
  if (lastName == '$' || lastName.startsWith('*.')) {
    const folders = paths.map(function readFolder(path) {
      return dirname(path)
    })

    return (
      folders.some(isOldFolder) ||
      (folderName.endsWith('ui') && folders.some(existsSync) == false)
    )
  }

  if (paths.some(leadsToAFile)) {
    return false
  }

  const isWholeFolder =
    (lastName == '' && paths.some(isOldFolder)) ||
    importedPaths.some(isOldFolder)

  // Such as 'components/ui/' + name, or require.context('@/components/ui').
  if (canImport && isWholeFolder) {
    return true
  }

  if (paths.some(isOldPlace)) {
    return true
  }

  // It led to something beside the old place, and now leads nowhere.
  if (old.movedFiles.has(file) && isRelative(word)) {
    return importedPaths.some(existsSync) == false
  }

  const canBeShortcutToOldPlace =
    folderName.endsWith('ui') || FIRST_SIGNS_OF_A_SHORTCUT.includes(word[0])

  // A shortcut that only another tool knows, such as "~ui/button".
  return (
    canBeShortcutToOldPlace &&
    old.oldNames.has(lastName.split('.')[0]) &&
    isInstalled(word, folder) == false
  )
}

function findPackageFolder(folder) {
  const packageFolder = listFoldersUpwards(folder).find(
    function hasPackage(above) {
      return existsSync(join(above, 'package.json'))
    },
  )

  return packageFolder ?? folder
}
