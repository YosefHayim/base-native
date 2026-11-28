#!/usr/bin/env node
import { copyFileSync, existsSync, mkdirSync, readFileSync } from 'node:fs'
import { basename, dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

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
  const skipped = []
  const shouldOverwrite = copyRequest.force == true

  for (const filePath of files) {
    const fileName = basename(filePath)
    const destination = join(copyRequest.destinationDirectory, fileName)
    const isAlreadyThere = existsSync(destination)
    const shouldSkip = isAlreadyThere && shouldOverwrite == false

    if (shouldSkip) {
      skipped.push(destination)
      continue
    }

    copyFileSync(filePath, destination)
    written.push(destination)
  }

  return { written, skipped }
}

function printUsage() {
  console.error('usage: base-native [add] <name> [--force]')
}

function readSourceDirectory() {
  return dirname(fileURLToPath(import.meta.url))
}

function readAddArguments(args) {
  const force = args.includes('--force')
  const name = args.find(function findName(arg) {
    return arg != '--force'
  })
  const isUnknownFlag = args.some(function findUnknownFlag(arg) {
    return arg.startsWith('--') && arg != '--force'
  })

  if (isUnknownFlag) {
    return { force, name, hasBadFlag: true }
  }

  return { force, name, hasBadFlag: false }
}

function runAdd(name, force) {
  const destinationDirectory = join(process.cwd(), 'components', 'ui')

  try {
    const copied = copyComponentFiles({
      sourceDirectory: readSourceDirectory(),
      name,
      destinationDirectory,
      force,
    })
    const isUnknown = copied == null

    if (isUnknown) {
      return { status: 'unknown', written: [], skipped: [] }
    }

    return {
      status: 'written',
      written: copied.written,
      skipped: copied.skipped,
    }
  } catch (error) {
    console.error({ error })

    return { status: 'failed', written: [], skipped: [] }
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

function printOutcome(outcome) {
  function printWritten(filePath) {
    console.log(filePath)
  }

  function printSkipped(filePath) {
    console.log(`skipped ${filePath}`)
  }

  outcome.written.forEach(printWritten)
  outcome.skipped.forEach(printSkipped)

  const hasSkipped = outcome.skipped.length > 0

  if (hasSkipped) {
    console.log('existing files kept; use --force to overwrite')
  }
}

function runCli() {
  const command = process.argv[2]
  const isExplicitAdd = command == 'add'
  const args = isExplicitAdd ? process.argv.slice(3) : process.argv.slice(2)

  if (args.length == 0) {
    printUsage()
    process.exit(2)
  }

  const addArguments = readAddArguments(args)
  const name = addArguments.name
  const isNameMissing = name == null
  const isNameEmpty = name == ''

  if (isNameMissing || isNameEmpty || addArguments.hasBadFlag) {
    printUsage()
    process.exit(2)
  }

  const outcome = runAdd(name, addArguments.force)
  const isUnknown = outcome.status == 'unknown'

  if (isUnknown) {
    console.error('unknown component')
    process.exit(2)
  }

  const isWritten = outcome.status == 'written'

  if (isWritten) {
    printOutcome(outcome)
  }

  process.exit(readExitCode(outcome))
}

function isCli() {
  const entry = process.argv[1]
  const isMissing = entry == null

  if (isMissing) {
    return false
  }

  return import.meta.url == pathToFileURL(entry).href
}

const isDirectRun = isCli()

if (isDirectRun) {
  runCli()
}

export {
  copyComponentFiles,
  listComponentFiles,
  pickComponentFile,
  readAddArguments,
}
