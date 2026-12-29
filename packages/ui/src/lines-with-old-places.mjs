// The last step of a move. It finds every text between quotes that still leads to
// an old place, whatever way of importing stands around it.
import { existsSync, readFileSync } from 'node:fs'
import { dirname } from 'node:path'

import { isCodeFile } from './app-files.mjs'
import {
  isInstalled,
  leadsToAFile,
  listMeantPaths,
  listQuotedParts,
  listWaysToWrite,
  QUOTES,
  readImportedName,
} from './app-imports.mjs'

// A Mac and Windows find "button.tsx" as "Button.tsx" too.
function writeLikeTheDisk(path, ignoresCapitals) {
  if (ignoresCapitals) {
    return path.toLowerCase()
  }

  return path
}

// The files have to be moved already. "broken" are the lines that lead to an old
// place for sure, and "worthALook" the ones that only look like it. Both are lists
// of { file, line, text }.
export function listLinesWithOldPlaces({ files, move }) {
  const { newPlaces, componentsFolder, readShortcuts } = move
  const ignoresCapitals = existsSync(componentsFolder.toUpperCase())
  const oldPaths = [...newPlaces.keys()]
    .flatMap(listWaysToWrite)
    .map(function writePath(path) {
      return writeLikeTheDisk(path, ignoresCapitals)
    })
  const oldNames = [...newPlaces.keys()].map(readImportedName)
  const old = {
    paths: new Set(oldPaths),
    names: new Set(oldNames),
    componentsFolder,
    readShortcuts,
    ignoresCapitals,
  }

  const lines = files.flatMap(function listLines(file) {
    return listOldLines(file, old)
  })

  return {
    broken: lines.filter(function isSure({ isBroken }) {
      return isBroken
    }),
    worthALook: lines.filter(function isUnsure({ isBroken }) {
      return isBroken == false
    }),
  }
}

function listOldLines(file, old) {
  const code = readFileSync(file, 'utf8')

  // Nearly every file ends here, so the slow look at its comments is rare.
  if (findOldLines({ file, code, old }).length == 0) {
    return []
  }

  return findOldLines({ file, code: dropComments(code), old })
}

function findOldLines({ file, code, old }) {
  return listQuotedParts(code)
    .filter(function hasSlash({ text }) {
      return text.includes('/')
    })
    .map(function judge({ start, text }) {
      const path = text.split('?')[0]
      const isBroken = isOldPlace(path, file, old)
      const isFound = isBroken || isLikeAnOldPlace(path, file, old)

      return { file, text, start, isBroken, isFound }
    })
    .filter(function isOld({ isFound }) {
      return isFound
    })
    .sort(function putFirstLineFirst(first, second) {
      return first.start - second.start
    })
    .map(function addLine({ text, start, isBroken }) {
      const line = code.slice(0, start).split('\n').length

      return { file, line, text, isBroken }
    })
}

function listPathsOf(text, file, old) {
  return listMeantPaths(text, {
    folder: dirname(file),
    readShortcuts: old.readShortcuts,
  }).map(function readPath({ path }) {
    return path
  })
}

function isOldPlace(text, file, old) {
  const paths = listPathsOf(text, file, old)
  const leadsToOldPlace = paths.some(function isOld(path) {
    return old.paths.has(writeLikeTheDisk(path, old.ignoresCapitals))
  })

  return leadsToOldPlace && paths.some(leadsToAFile) == false
}

// A shortcut that only another tool knows, such as "~ui/button", or a name that is
// only known when the app runs, as in `components/ui/${name}`.
function isLikeAnOldPlace(text, file, old) {
  if (isCodeFile(file) == false) {
    return false
  }

  const lastSlash = text.lastIndexOf('/')
  const folderPath = text.slice(0, lastSlash)
  const lastName = text.slice(lastSlash + 1)

  if (lastName.startsWith('${') || lastName.startsWith('*.')) {
    return listPathsOf(folderPath, file, old).includes(old.componentsFolder)
  }

  const isAddress = text.includes('://')

  return (
    folderPath.endsWith('ui') &&
    old.names.has(readImportedName(lastName)) &&
    isAddress == false &&
    text.includes(' ') == false &&
    listPathsOf(text, file, old).some(leadsToAFile) == false &&
    isInstalled(text, dirname(file)) == false
  )
}

// The code without its comments. Every line keeps its number.
function dropComments(code) {
  let codeWithoutComments = ''
  let openComment = null
  let openQuote = null
  let letterBefore = ''

  for (const letter of code) {
    const lastTwo = `${letterBefore}${letter}`

    letterBefore = letter

    if (openComment != null) {
      if (letter == '\n') {
        codeWithoutComments += letter
      }

      const isEndOfLine = openComment == '//' && letter == '\n'
      const isEndOfBlock = openComment == '/*' && lastTwo == '*/'

      if (isEndOfLine || isEndOfBlock) {
        openComment = null
      }
    } else if (openQuote != null) {
      codeWithoutComments += letter

      const isEndOfLine = letter == '\n' && openQuote != '`'
      const isEndOfText = letter == openQuote && lastTwo[0] != '\\'

      if (isEndOfLine || isEndOfText) {
        openQuote = null
      }
    } else if (lastTwo == '//' || lastTwo == '/*') {
      codeWithoutComments = codeWithoutComments.slice(0, -1)
      openComment = lastTwo
      letterBefore = ''
    } else {
      codeWithoutComments += letter

      if (QUOTES.includes(letter)) {
        openQuote = letter
      }
    }
  }

  return codeWithoutComments
}
