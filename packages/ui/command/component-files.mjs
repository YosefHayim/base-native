// Which files belong to a component, and where they lie in the kit.
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { basename, dirname, join } from 'node:path'

// Here lies the start of a whole app, not single components. The pieces of a kit
// even have the names of the components they show.
const FOLDER_OF_THE_APP_START = 'kit'

// Also the folders inside others, such as buttons/press-movements.
/** @param {string} sourceDirectory */
export function listComponentFolders(sourceDirectory) {
  return listFolders(sourceDirectory)
    .filter(function hasComponents(folder) {
      return folder != FOLDER_OF_THE_APP_START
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

/** @param {string} directory */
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
/**
 * @param {string} name
 * @param {string} sourceDirectory
 */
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

// For a name that has to be a component, such as one that was checked before.
/**
 * @param {string} name
 * @param {string} sourceDirectory
 */
export function findComponentFile(name, sourceDirectory) {
  const componentFile = pickComponentFile(name, sourceDirectory)

  if (componentFile == null) {
    throw new Error(`unknown component "${name}"`)
  }

  return componentFile
}

// A file and its versions for one platform.
/**
 * @param {string} directory
 * @param {string} importPath
 */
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
/** @param {string} line */
export function readRelativeImport(line) {
  const wordsBefore = WORDS_BEFORE_A_PATH.find(function isInLine(words) {
    return line.includes(`${words}.`)
  })

  if (wordsBefore == null) {
    return null
  }

  const [, afterWords] = line.split(wordsBefore)

  if (afterWords == null) {
    return null
  }

  const [importPath] = afterWords.split("'")

  return importPath ?? null
}

/** @param {string} filePath */
export function listRelativeImports(filePath) {
  const lines = readFileSync(filePath, 'utf8').split('\n')

  return lines.map(readRelativeImport).filter(function isImport(importPath) {
    return importPath != null
  })
}

// The file of a component and every file it needs. Null for an unknown name.
/**
 * @param {string} sourceDirectory
 * @param {string} name
 */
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

// The same files, for a name that has to be a component.
/**
 * @param {string} sourceDirectory
 * @param {string} name
 */
export function listKnownComponentFiles(sourceDirectory, name) {
  const files = listComponentFiles(sourceDirectory, name)

  if (files == null) {
    throw new Error(`unknown component "${name}"`)
  }

  return files
}

/**
 * @param {string} sourceDirectory
 * @param {string} name
 */
export function needsSvg(sourceDirectory, name) {
  const files = listKnownComponentFiles(sourceDirectory, name)

  return files.some(function drawsWithSvg(filePath) {
    return readFileSync(filePath, 'utf8').includes("from 'react-native-svg'")
  })
}

/** @param {string} path */
export function readComponentName(path) {
  const [componentName] = basename(path).split('.')

  return componentName ?? ''
}
