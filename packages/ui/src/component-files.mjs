import { copyFileSync, existsSync, mkdirSync, readFileSync } from 'node:fs'
import { basename, dirname, join } from 'node:path'

export function pickComponentFile(name, sourceDirectory) {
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

export function listComponentFiles(sourceDirectory, name) {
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

export function copyComponentFiles(copyRequest) {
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
    const copyState = readCopyState(destination, readFileSync(filePath))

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

// How a file in the app compares with the one that would be written there.
export function readCopyState(destination, original) {
  if (existsSync(destination) == false) {
    return 'missing'
  }

  const copy = readFileSync(destination)

  if (copy.equals(original)) {
    return 'same'
  }

  return 'changed'
}

// Copies several components. A file that two of them share is listed once.
export function copyEveryComponent({ names, ...copyRequest }) {
  const written = []
  const kept = new Set()

  for (const name of names) {
    const added = copyComponentFiles({ ...copyRequest, name })

    written.push(...added.written)

    for (const keptFile of added.kept) {
      kept.add(keptFile)
    }
  }

  return { written, kept: [...kept] }
}
