import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
} from 'node:fs'
import { dirname, join, relative } from 'node:path'

// Here lie whole app starts and their command, not single components. The
// pieces of a kit even have the names of the components they show.
const FOLDERS_OF_KITS = ['kit', 'kit-command']

// Also the folders inside others, such as buttons/press-movements.
export function listComponentFolders(sourceDirectory) {
  return listFolders(sourceDirectory)
    .filter(function hasComponents(folder) {
      return FOLDERS_OF_KITS.includes(folder) == false
    })
    .flatMap(function addInnerFolders(folder) {
      const innerFolders = listFolders(join(sourceDirectory, folder)).map(
        function addOuterFolder(innerFolder) {
          return join(folder, innerFolder)
        },
      )

      return [folder, ...innerFolders]
    })
}

function listFolders(directory) {
  return readdirSync(directory, { withFileTypes: true })
    .filter(function isFolder(entry) {
      return entry.isDirectory()
    })
    .map(function readName(entry) {
      return entry.name
    })
}

// No two components share a name, so the name finds the folder.
export function pickComponentFile(name, sourceDirectory) {
  // A dot is only in the names of tests, web versions and paths. A Mac would
  // find "Button" too, and other computers would not.
  if (name.includes('.') || name != name.toLowerCase()) {
    return null
  }

  const candidates = listComponentFolders(sourceDirectory).flatMap(
    function listPlaces(folder) {
      return [
        join(sourceDirectory, folder, `${name}.tsx`),
        join(sourceDirectory, folder, `${name}.ts`),
      ]
    },
  )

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

export function copyComponentFiles(copyRequest) {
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
    const copyState = readCopyState(destination, readFileSync(filePath))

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

function listOriginals({ names, sourceDirectory }) {
  const files = names.flatMap(function listFiles(name) {
    return listComponentFiles(sourceDirectory, name)
  })

  return [...new Set(files)]
}

// Where the files of these components go in the app.
export function listDestinations({ destinationDirectory, ...components }) {
  return listOriginals(components).map(function findDestination(original) {
    const path = relative(components.sourceDirectory, original)

    return join(destinationDirectory, path)
  })
}

// Every file that these components bring, with its place in the app and how the
// file there compares with it. Writes nothing.
export function planComponentCopies({
  names,
  sourceDirectory,
  destinationDirectory,
}) {
  const originals = listOriginals({ names, sourceDirectory })

  return originals.map(function planCopy(original) {
    const path = relative(sourceDirectory, original)
    const destination = join(destinationDirectory, path)

    return {
      path,
      original,
      destination,
      copyState: readCopyState(destination, readFileSync(original)),
    }
  })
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
