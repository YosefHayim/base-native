#!/usr/bin/env node
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readFileSync,
  realpathSync,
} from 'node:fs'
import { basename, dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

import { RENAMED_COMPONENTS } from './renamed-components.mjs'

// Names below it only share a few letters by chance.
const LOWEST_LIKENESS_TO_SUGGEST = 0.45

function pickComponentFile(name, sourceDirectory) {
  // Keeps names like button and context-menu, and rejects paths.
  const isPlainName = /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(name)

  if (isPlainName == false) {
    return null
  }

  const tsxFile = join(sourceDirectory, `${name}.tsx`)
  const isTsxThere = existsSync(tsxFile)

  if (isTsxThere) {
    return tsxFile
  }

  const tsFile = join(sourceDirectory, `${name}.ts`)
  const isTsThere = existsSync(tsFile)

  if (isTsThere) {
    return tsFile
  }

  return null
}

function listSiblingFiles(directory, importName) {
  const candidates = [
    join(directory, `${importName}.tsx`),
    join(directory, `${importName}.ts`),
    join(directory, `${importName}.web.tsx`),
    join(directory, `${importName}.web.ts`),
    join(directory, `${importName}.native.tsx`),
  ]

  function keepExisting(filePath) {
    return existsSync(filePath)
  }

  return candidates.filter(keepExisting)
}

function readRelativeImport(line) {
  const marker = "from './"
  const start = line.indexOf(marker)
  const isMissing = start == -1

  if (isMissing) {
    return null
  }

  const nameStart = start + marker.length
  const end = line.indexOf("'", nameStart)
  const isOpen = end == -1

  if (isOpen) {
    return null
  }

  return line.slice(nameStart, end)
}

function listRelativeImports(filePath) {
  const source = readFileSync(filePath, 'utf8')
  const lines = source.split('\n')
  const imports = []

  for (const line of lines) {
    const importName = readRelativeImport(line)
    const isImport = importName != null

    if (isImport) {
      imports.push(importName)
    }
  }

  return imports
}

function listComponentFiles(sourceDirectory, name) {
  const firstFile = pickComponentFile(name, sourceDirectory)
  const isUnknown = firstFile == null

  if (isUnknown) {
    return null
  }

  const pending = [firstFile]
  const seen = []

  while (pending.length > 0) {
    const filePath = pending.pop()
    const isGone = filePath == null

    if (isGone) {
      return seen
    }

    const isSeen = seen.includes(filePath)

    if (isSeen) {
      continue
    }

    seen.push(filePath)

    const importNames = listRelativeImports(filePath)
    const directory = dirname(filePath)

    for (const importName of importNames) {
      const siblings = listSiblingFiles(directory, importName)

      for (const sibling of siblings) {
        pending.push(sibling)
      }
    }
  }

  return seen
}

function copyComponentFiles(copyRequest) {
  const files = listComponentFiles(
    copyRequest.sourceDirectory,
    copyRequest.name,
  )
  const isUnknown = files == null

  if (isUnknown) {
    return null
  }

  mkdirSync(copyRequest.destinationDirectory, { recursive: true })

  const written = []
  const kept = []

  for (const filePath of files) {
    const destination = join(
      copyRequest.destinationDirectory,
      basename(filePath),
    )
    const copyState = readCopyState(filePath, destination)

    if (copyState == 'same') {
      continue
    }

    if (copyState == 'changed' && copyRequest.isReplacing != true) {
      kept.push(destination)
      continue
    }

    copyFileSync(filePath, destination)
    written.push(destination)
  }

  return { written, kept }
}

function readCopyState(filePath, destination) {
  if (existsSync(destination) == false) {
    return 'missing'
  }

  const copy = readFileSync(destination)
  const original = readFileSync(filePath)

  if (copy.equals(original)) {
    return 'same'
  }

  return 'changed'
}

function printUsage() {
  console.error('usage: touchmade add <name> <name> … [--replace]')
}

function readSourceDirectory() {
  return dirname(fileURLToPath(import.meta.url))
}

function copyEveryComponent(names, isReplacing) {
  const written = []
  // Two components can share a file that was kept, and it is listed once.
  const kept = new Set()

  for (const name of names) {
    const added = copyComponentFiles({
      sourceDirectory: readSourceDirectory(),
      name,
      destinationDirectory: join(process.cwd(), 'components', 'ui'),
      isReplacing,
    })

    written.push(...added.written)

    for (const keptFile of added.kept) {
      kept.add(keptFile)
    }
  }

  return { written, kept: [...kept] }
}

function listPublishedNames() {
  const packageFile = join(readSourceDirectory(), '..', 'package.json')
  const packageDetails = JSON.parse(readFileSync(packageFile, 'utf8'))

  return Object.keys(packageDetails.exports).map(function readName(path) {
    return path.replace('./', '')
  })
}

// "card" becomes "c", "a", "r", "d", "ca", "ar" and "rd". The single letters
// find "crad", the pairs keep names apart that only use the same letters.
function listLettersAndPairs(name) {
  const letters = [...name.toLowerCase()]
  const pairs = letters
    .map(function joinWithNextLetter(letter, position) {
      return `${letter}${letters[position + 1]}`
    })
    .slice(0, -1)

  return [...letters, ...pairs]
}

// About 1 for the same name, 0 for a name without one letter in common.
function measureLikeness(typedName, publishedName) {
  const typedParts = listLettersAndPairs(typedName)
  const publishedParts = listLettersAndPairs(publishedName)
  const sharedParts = typedParts.filter(function isShared(part) {
    return publishedParts.includes(part)
  })

  return (2 * sharedParts.length) / (typedParts.length + publishedParts.length)
}

function listClosestNames(typedName) {
  const alikeNames = listAlikeNames(typedName)

  const renamed = RENAMED_COMPONENTS.find(function isOldName({ oldName }) {
    return oldName == typedName
  })

  if (renamed == null) {
    return alikeNames.slice(0, 3)
  }

  const otherNames = alikeNames.filter(function isAnotherName(name) {
    return name != renamed.newName
  })

  return [renamed.newName, ...otherNames].slice(0, 3)
}

function listAlikeNames(typedName) {
  return listPublishedNames()
    .map(function addLikeness(name) {
      return { name, likeness: measureLikeness(typedName, name) }
    })
    .filter(function isAlike({ likeness }) {
      return likeness > LOWEST_LIKENESS_TO_SUGGEST
    })
    .sort(function putClosestFirst(first, second) {
      return second.likeness - first.likeness
    })
    .map(function readName({ name }) {
      return name
    })
}

function printUnknownName(name) {
  const closestNames = listClosestNames(name)

  console.error(`unknown component "${name}"`)

  if (closestNames.length > 0) {
    console.error(`Closest names: ${closestNames.join(', ')}`)
  }
}

function printFile(filePath) {
  console.log(filePath)
}

function printKept(names, kept) {
  if (kept.length == 0) {
    return
  }

  const allNames = names.join(' ')

  console.log(`\nKept ${countFiles(kept)} different from this version:`)
  kept.forEach(printFile)
  console.log('\nYou changed them, or they come from an older version.')
  console.log(`To take the new ones: npx touchmade add ${allNames} --replace`)
}

function countFiles(files) {
  if (files.length == 1) {
    return '1 file that is'
  }

  return `${files.length} files that are`
}

function runCli() {
  const [command, ...wordsAfterCommand] = process.argv.slice(2)
  const names = wordsAfterCommand.filter(function isName(word) {
    return word != '' && word.startsWith('--') == false
  })

  if (command != 'add' || names.length == 0) {
    printUsage()
    process.exit(2)
  }

  const unknownOption = wordsAfterCommand.find(function isUnknown(word) {
    return word.startsWith('--') && word != '--replace'
  })

  if (unknownOption != null) {
    console.error(`unknown option "${unknownOption}", nothing was copied`)
    printUsage()
    process.exit(2)
  }

  const unknownNames = names.filter(function isUnknown(name) {
    return pickComponentFile(name, readSourceDirectory()) == null
  })

  if (unknownNames.length > 0) {
    unknownNames.forEach(printUnknownName)
    console.error('\nNothing was copied.')
    console.error('All names: https://touchmade.dev/components')
    process.exit(2)
  }

  const isReplacing = wordsAfterCommand.includes('--replace')

  try {
    const { written, kept } = copyEveryComponent(names, isReplacing)

    written.forEach(printFile)
    printKept(names, kept)
  } catch (error) {
    console.error({ error })
    process.exit(1)
  }
}

function isCli() {
  const entry = process.argv[1]
  const isMissing = entry == null

  if (isMissing || existsSync(entry) == false) {
    return false
  }

  return realpathSync(entry) == realpathSync(fileURLToPath(import.meta.url))
}

const isDirectRun = isCli()

if (isDirectRun) {
  runCli()
}

export { copyComponentFiles, listComponentFiles, pickComponentFile }
