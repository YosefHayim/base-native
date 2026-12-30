// Which files belong to a component, and where they lie in the kit.
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { basename, dirname, join } from 'node:path'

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

// A file and its versions for one platform.
export function listVersions(directory, importPath) {
  const candidates = [
    join(directory, `${importPath}.tsx`),
    join(directory, `${importPath}.ts`),
    join(directory, `${importPath}.web.tsx`),
    join(directory, `${importPath}.web.ts`),
    join(directory, `${importPath}.native.tsx`),
  ]

  return candidates.filter(existsSync)
}

// A component adds its words to the language with: declare module '…/language'
const WORDS_BEFORE_A_PATH = ["from '", "declare module '"]

// "import { Button } from '../buttons/button'" gives "../buttons/button", and a
// line that names no other file of the kit gives null.
export function readRelativeImport(line) {
  const wordsBefore = WORDS_BEFORE_A_PATH.find(function isInLine(words) {
    return line.includes(`${words}.`)
  })

  if (wordsBefore == null) {
    return null
  }

  const [, afterWords] = line.split(wordsBefore)
  const [importPath] = afterWords.split("'")

  return importPath
}

export function listRelativeImports(filePath) {
  const lines = readFileSync(filePath, 'utf8').split('\n')

  return lines.map(readRelativeImport).filter(function isImport(importPath) {
    return importPath != null
  })
}

// The file of a component and every file it needs. Null for an unknown name.
export function listComponentFiles(sourceDirectory, name) {
  const firstFile = pickComponentFile(name, sourceDirectory)

  if (firstFile == null) {
    return null
  }

  const files = new Set([firstFile])

  // Files that are added on the way are visited too.
  for (const filePath of files) {
    for (const importPath of listRelativeImports(filePath)) {
      const versions = listVersions(dirname(filePath), importPath)

      for (const version of versions) {
        files.add(version)
      }
    }
  }

  return [...files]
}

export function needsSvg(sourceDirectory, name) {
  const files = listComponentFiles(sourceDirectory, name)

  return files.some(function drawsWithSvg(filePath) {
    return readFileSync(filePath, 'utf8').includes("from 'react-native-svg'")
  })
}

export function readComponentName(path) {
  return basename(path).split('.')[0]
}
