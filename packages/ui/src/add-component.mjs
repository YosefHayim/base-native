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
  console.error('usage: touchmade add <name> [--replace]')
}

function readSourceDirectory() {
  return dirname(fileURLToPath(import.meta.url))
}

function runAdd(name, isReplacing) {
  const destinationDirectory = join(process.cwd(), 'components', 'ui')

  try {
    const added = copyComponentFiles({
      sourceDirectory: readSourceDirectory(),
      name,
      destinationDirectory,
      isReplacing,
    })
    const isUnknown = added == null

    if (isUnknown) {
      return { status: 'unknown' }
    }

    return { status: 'written', written: added.written, kept: added.kept }
  } catch (error) {
    console.error({ error })

    return { status: 'failed' }
  }
}

function readExitCode(outcome) {
  switch (outcome.status) {
    case 'written':
      return 0

    case 'unknown':
      return 2

    case 'failed':
      return 1
  }
}

function printFile(filePath) {
  console.log(filePath)
}

function printKept(name, kept) {
  if (kept.length == 0) {
    return
  }

  console.log(`\nKept ${countFiles(kept)} different from this version:`)
  kept.forEach(printFile)
  console.log('\nYou changed them, or they come from an older version.')
  console.log(`To take the new ones: npx touchmade add ${name} --replace`)
}

function countFiles(files) {
  if (files.length == 1) {
    return '1 file that is'
  }

  return `${files.length} files that are`
}

function runCli() {
  const command = process.argv[2]
  const name = process.argv[3]
  const isAdd = command == 'add'

  if (isAdd == false) {
    printUsage()
    process.exit(2)
  }

  const isNameMissing = name == null

  if (isNameMissing) {
    printUsage()
    process.exit(2)
  }

  const isNameEmpty = name == ''

  if (isNameEmpty) {
    printUsage()
    process.exit(2)
  }

  const isReplacing = process.argv.includes('--replace')
  const outcome = runAdd(name, isReplacing)
  const isUnknown = outcome.status == 'unknown'

  if (isUnknown) {
    console.error(`unknown component "${name}"`)
    console.error('All names: https://touchmade.dev/components')
    process.exit(2)
  }

  const isWritten = outcome.status == 'written'

  if (isWritten) {
    outcome.written.forEach(printFile)
    printKept(name, outcome.kept)
  }

  process.exit(readExitCode(outcome))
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
