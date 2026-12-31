// Which files belong to a component, and where they lie in the kit.
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { basename, dirname, join, sep } from 'node:path'

// Here lies the start of a whole app, not single components. The pieces of a kit
// even have the names of the components they show.
const FOLDER_OF_THE_APP_START = 'kit'

// It holds buttons, charts and every other group.
const FOLDER_OF_THE_GROUPS = 'src'

// A component with several files has a folder. Its main file has the name of that
// folder, and the others leave it out: "copy-button/copy-button.tsx" and
// "copy-button/parts.tsx".
export function isFolderOfComponent(folder: string) {
  // A group can have a file with its own name: "src/illustrations/illustrations.tsx".
  const isGroup = basename(dirname(folder)) == FOLDER_OF_THE_GROUPS

  if (isGroup) {
    return false
  }

  const mainFile = join(folder, basename(folder))

  return existsSync(`${mainFile}.tsx`) || existsSync(`${mainFile}.ts`)
}

// The name by which the package and an app know a file, also without its ending.
// "copy-button/parts" is "copy-button-parts", because "parts" alone says nothing.
export function readWholeName(filePath: string) {
  const folder = dirname(filePath)
  const folderName = basename(folder)
  const name = readComponentName(filePath)

  if (name == folderName || isFolderOfComponent(folder) == false) {
    return name
  }

  return `${folderName}-${name}`
}

// "copy-button/parts.web.tsx" is "copy-button-parts.web.tsx".
export function writeWholeFileName(filePath: string) {
  return basename(filePath).replace(
    readComponentName(filePath),
    readWholeName(filePath),
  )
}

// The kit stays the same while a command runs, so its files are listed once.
const filesOfEachKit = new Map<string, Map<string, string>>()

function listFilesByName(sourceDirectory: string) {
  const knownFiles = filesOfEachKit.get(sourceDirectory)

  if (knownFiles != null) {
    return knownFiles
  }

  const filesByName = new Map<string, string>()
  const paths = readdirSync(sourceDirectory, {
    recursive: true,
    encoding: 'utf8',
  })

  for (const path of paths) {
    const [firstFolder] = path.split(sep)
    const [, ...endings] = basename(path).split('.')

    // A test and a version for the web have a second ending too, but only types
    // are a file of their own.
    const isCode = ['tsx', 'ts', 'd.ts'].includes(endings.join('.'))

    if (isCode && firstFolder != FOLDER_OF_THE_APP_START) {
      const filePath = join(sourceDirectory, path)

      filesByName.set(readWholeName(filePath), filePath)
    }
  }

  filesOfEachKit.set(sourceDirectory, filesByName)

  return filesByName
}

// No two files share a whole name, so the name finds the file.
export function pickComponentFile(name: string, sourceDirectory: string) {
  return listFilesByName(sourceDirectory).get(name) ?? null
}

// For a name that has to be a component, such as one that was checked before.
export function findComponentFile(name: string, sourceDirectory: string) {
  const componentFile = pickComponentFile(name, sourceDirectory)

  if (componentFile == null) {
    throw new Error(`unknown component "${name}"`)
  }

  return componentFile
}

// One file, and its version for the web in the rare case that it has one.
export function listOwnFiles(sourceDirectory: string, name: string) {
  const file = findComponentFile(name, sourceDirectory)

  return listVersions(dirname(file), readComponentName(file))
}

// A file and its versions for one platform.
function listVersions(directory: string, importPath: string) {
  const candidates = [
    join(directory, `${importPath}.tsx`),
    join(directory, `${importPath}.ts`),
    join(directory, `${importPath}.web.tsx`),
    join(directory, `${importPath}.web.ts`),
    join(directory, `${importPath}.native.tsx`),
    // Only types, such as those that an older React Native lacks.
    join(directory, `${importPath}.d.ts`),
  ]

  return candidates.filter(existsSync)
}

// A component adds its words to the language with: declare module '…/language'
const WORDS_BEFORE_A_PATH = ["from '", "declare module '"]

// "import { Button } from '../button/button'" gives "../button/button", and a
// line that names no other file of the kit gives null.
export function readRelativeImport(line: string) {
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

export function listRelativeImports(filePath: string) {
  const lines = readFileSync(filePath, 'utf8').split('\n')

  return lines.map(readRelativeImport).filter(function isImport(importPath) {
    return importPath != null
  })
}

// The file of a component and every file it needs. Null for an unknown name.
export function listComponentFiles(sourceDirectory: string, name: string) {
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
export function listKnownComponentFiles(sourceDirectory: string, name: string) {
  const files = listComponentFiles(sourceDirectory, name)

  if (files == null) {
    throw new Error(`unknown component "${name}"`)
  }

  return files
}

export function needsSvg(sourceDirectory: string, name: string) {
  const files = listKnownComponentFiles(sourceDirectory, name)

  return files.some(function drawsWithSvg(filePath) {
    return readFileSync(filePath, 'utf8').includes("from 'react-native-svg'")
  })
}

export function readComponentName(path: string) {
  const [componentName] = basename(path).split('.')

  return componentName ?? ''
}
