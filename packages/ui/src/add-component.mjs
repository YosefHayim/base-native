#!/usr/bin/env node
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  realpathSync,
} from 'node:fs'
import { basename, dirname, join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'

import { findOldFiles, moveOldFiles } from './move-old-files.mjs'

// Names below it only share a few letters by chance.
const LOWEST_LIKENESS_TO_SUGGEST = 0.45

const OPTIONS = ['--replace', '--beside']

// No two files of the kit share a name, so the name finds the folder.
function pickComponentFile(name, sourceDirectory) {
  // A dot is only in the names of tests, web versions and paths. A Mac would
  // find "Button" too, and other computers would not.
  if (name.includes('.') || name != name.toLowerCase()) {
    return null
  }

  const folders = readdirSync(sourceDirectory)
  const candidates = folders.flatMap(function listPlaces(folder) {
    return [
      join(sourceDirectory, folder, `${name}.tsx`),
      join(sourceDirectory, folder, `${name}.ts`),
    ]
  })

  return candidates.find(existsSync) ?? null
}

function listImportedFiles(directory, importPath) {
  const candidates = [
    join(directory, `${importPath}.tsx`),
    join(directory, `${importPath}.ts`),
    join(directory, `${importPath}.web.tsx`),
    join(directory, `${importPath}.web.ts`),
    join(directory, `${importPath}.native.tsx`),
  ]

  function keepExisting(filePath) {
    return existsSync(filePath)
  }

  return candidates.filter(keepExisting)
}

function readRelativeImport(line) {
  const [, afterFrom] = line.split("from '")

  if (afterFrom == null || afterFrom.startsWith('.') == false) {
    return null
  }

  const [importPath] = afterFrom.split("'")

  return importPath
}

function listRelativeImports(filePath) {
  const source = readFileSync(filePath, 'utf8')
  const lines = source.split('\n')
  const imports = []

  for (const line of lines) {
    const importPath = readRelativeImport(line)

    if (importPath != null) {
      imports.push(importPath)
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

    const importPaths = listRelativeImports(filePath)
    const directory = dirname(filePath)

    for (const importPath of importPaths) {
      const importedFiles = listImportedFiles(directory, importPath)

      for (const importedFile of importedFiles) {
        pending.push(importedFile)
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

  const written = []
  const kept = []

  for (const filePath of files) {
    // The app gets the same folders as the kit, so the imports still fit.
    const destination = join(
      copyRequest.destinationDirectory,
      relative(copyRequest.sourceDirectory, filePath),
    )
    const copyState = readCopyState(filePath, destination)

    if (copyState == 'same') {
      continue
    }

    if (copyState == 'changed' && copyRequest.isReplacing != true) {
      kept.push(destination)
      continue
    }

    mkdirSync(dirname(destination), { recursive: true })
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
  console.error('usage: touchmade add <name> <name> … [--replace] [--beside]')
  console.error('       touchmade move')
}

function readSourceDirectory() {
  return dirname(fileURLToPath(import.meta.url))
}

function readDestinationDirectory() {
  return join(process.cwd(), 'components', 'ui')
}

// What already lies directly in components/ui under the name of a file that
// these components bring: files of an older version, and files of the app.
function findSameNames(names) {
  const sourceDirectory = readSourceDirectory()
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
    readDestinationDirectory(),
  )

  return {
    oldCopies: [...newPlaces.keys()].filter(isNeeded),
    filesOfTheApp: filesOfTheApp.filter(isNeeded),
  }
}

function printFilesOfTheApp(filesOfTheApp) {
  if (filesOfTheApp.length == 0) {
    return
  }

  console.log('\nNot from Touchmade, so they stay, beside the new ones:')
  filesOfTheApp.forEach(printFile)
}

function printOldCopies(names, oldCopies) {
  const allNames = names.join(' ')

  console.error(
    'Nothing was copied. These files of an older version are already there:',
  )
  oldCopies.forEach(function printOldCopy(filePath) {
    console.error(filePath)
  })
  console.error('\nSince version 4 the files lie in folders, such as buttons.')
  console.error('To move yours, with your changes: npx touchmade move')
  console.error('Then run this command again.')
  console.error('\nThey have nothing to do with Touchmade? To leave them there')
  console.error(
    `and add the new ones too: npx touchmade add ${allNames} --beside`,
  )
}

function runMove() {
  const { moved, corrected, filesInBothPlaces } = moveOldFiles({
    sourceDirectory: readSourceDirectory(),
    appDirectory: process.cwd(),
  })

  if (filesInBothPlaces.length > 0) {
    console.error('Nothing was moved. These files are in a folder too:')
    filesInBothPlaces.forEach(function printOldPlace(filePath) {
      console.error(filePath)
    })
    console.error('\nKeep the one with your changes, then run this again.')
    process.exit(2)
  }

  if (moved.length == 0) {
    console.log('No files of an older version lie directly in components/ui.')
    return
  }

  moved.forEach(printFile)

  if (corrected.length > 0) {
    console.log('\nThe imports in these files lead to the new places:')
    corrected.forEach(printFile)
  }

  console.log(
    '\nYour changes are still in the files. To compare them with this',
  )
  console.log('version, add your components again: npx touchmade add <name>')
}

function copyEveryComponent(names, isReplacing) {
  const written = []
  // Two components can share a file that was kept, and it is listed once.
  const kept = new Set()

  for (const name of names) {
    const added = copyComponentFiles({
      sourceDirectory: readSourceDirectory(),
      name,
      destinationDirectory: readDestinationDirectory(),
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
    .slice(0, 3)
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

  if (command == 'move' && wordsAfterCommand.length == 0) {
    runMove()
    return
  }

  if (command != 'add' || names.length == 0) {
    printUsage()
    process.exit(2)
  }

  const unknownOption = wordsAfterCommand.find(function isUnknown(word) {
    return word.startsWith('--') && OPTIONS.includes(word) == false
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

  const { oldCopies, filesOfTheApp } = findSameNames(names)

  if (oldCopies.length > 0 && wordsAfterCommand.includes('--beside') == false) {
    printOldCopies(names, oldCopies)
    process.exit(2)
  }

  const isReplacing = wordsAfterCommand.includes('--replace')

  try {
    const { written, kept } = copyEveryComponent(names, isReplacing)

    written.forEach(printFile)
    printFilesOfTheApp(filesOfTheApp)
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
