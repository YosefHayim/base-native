// What the command writes into an app: one file for every component. Everything
// else that the file imports comes from the package.
//
// Until version 4 an app got every file, in folders. Such an app goes on that
// way, because its components have to share one design.
import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  writeFileSync,
} from 'node:fs'
import { basename, dirname, join, relative, sep } from 'node:path'
import { URL } from 'node:url'

import {
  isFolderOfComponent,
  listKnownComponentFiles,
  listOwnFiles,
  needsSvg,
  readComponentName,
  readRelativeImport,
  readWholeName,
  writeWholeFileName,
} from './component-files.ts'

export interface CopyRequest {
  names: readonly string[]
  sourceDirectory: string
  destinationDirectory: string
}

export type CopyState = 'missing' | 'same' | 'changed'

export interface ComponentCopy {
  path: string
  destination: string
  content: string
  copyState: CopyState
}

const PACKAGE = 'touchmade'
const PACKAGE_FILE = new URL('../package.json', import.meta.url)
const packageDetails: { exports: { [path: string]: unknown } } = JSON.parse(
  readFileSync(PACKAGE_FILE, 'utf8'),
)
const publishedPaths = Object.keys(packageDetails.exports)

export function hasEveryPart(componentsFolder: string) {
  return ['design.ts', 'design-provider.tsx'].some(function isThere(fileName) {
    return existsSync(join(componentsFolder, 'design', fileName))
  })
}

// Where the files of these components go in the app.
export function listDestinations({
  names,
  sourceDirectory,
  destinationDirectory,
}: CopyRequest) {
  const copiesEveryPart = hasEveryPart(destinationDirectory)
  const destinations = names.flatMap(function listForName(name) {
    if (copiesEveryPart) {
      return listKnownComponentFiles(sourceDirectory, name).map(
        function keepGroup(original) {
          const path = relative(sourceDirectory, findPlaceInGroup(original))

          return join(destinationDirectory, path)
        },
      )
    }

    return listOwnFiles(sourceDirectory, name).map(function dropFolder(file) {
      return join(destinationDirectory, writeWholeFileName(file))
    })
  })

  return [...new Set(destinations)]
}

// An app from version 4 has a folder for each group, and none for a component:
// "buttons/copy-button/parts.tsx" is its "buttons/copy-button-parts.tsx".
export function findPlaceInGroup(kitFile: string) {
  const folder = dirname(kitFile)
  const wholeFileName = writeWholeFileName(kitFile)

  if (isFolderOfComponent(folder)) {
    return join(dirname(folder), wholeFileName)
  }

  return join(folder, wholeFileName)
}

// Every file that these components bring, with its code, its place in the app and
// how the file there compares with it. Writes nothing.
export function planComponentCopies(copyRequest: CopyRequest): ComponentCopy[] {
  if (hasEveryPart(copyRequest.destinationDirectory)) {
    return planEveryPart(copyRequest)
  }

  return planOneFileEach(copyRequest)
}

function planEveryPart({
  names,
  sourceDirectory,
  destinationDirectory,
}: CopyRequest) {
  const originals = names.flatMap(function listFiles(name) {
    return listKnownComponentFiles(sourceDirectory, name)
  })

  return [...new Set(originals)].map(function planCopy(original) {
    const path = relative(sourceDirectory, findPlaceInGroup(original))
    const destination = join(destinationDirectory, path)
    const content = connectToGroups(original)

    return {
      path,
      destination,
      content,
      copyState: readCopyState(destination, content),
    }
  })
}

// The code of a file, with imports that fit an app from version 4.
function connectToGroups(original: string) {
  const folderInApp = dirname(findPlaceInGroup(original))

  return connectImports(original, function findWayInApp(importedFile) {
    const way = relative(folderInApp, findPlaceInGroup(importedFile))
    const wayWithSlashes = way.split(sep).join('/')

    if (wayWithSlashes.startsWith('.')) {
      return wayWithSlashes
    }

    return `./${wayWithSlashes}`
  })
}

// A copy lies in another folder than the original, so "../button/button" would
// find nothing there. Every such line gets the import path that fits the app.
function connectImports(
  original: string,
  findPathInApp: (importedFile: string) => string,
) {
  const lines = readFileSync(original, 'utf8')
    .split('\n')
    .map(function connectLine(line) {
      const importPath = readRelativeImport(line)

      if (importPath == null) {
        return line
      }

      const importedFile = join(dirname(original), importPath)
      const pathInApp = findPathInApp(importedFile)

      return line.replace(`'${importPath}'`, `'${pathInApp}'`)
    })

  return lines.join('\n')
}

export function planOneFileEach({
  names,
  sourceDirectory,
  destinationDirectory,
}: CopyRequest) {
  function isInApp(name: string) {
    const ownCopy = findOwnCopy(name, destinationDirectory)

    if (ownCopy == null) {
      return names.includes(name)
    }

    return isCopyOfComponent(ownCopy)
  }

  const originals = names.flatMap(function listFiles(name) {
    return listOwnFiles(sourceDirectory, name)
  })

  return [...new Set(originals)].map(function planCopy(original) {
    const path = writeWholeFileName(original)
    const destination = join(destinationDirectory, path)
    const code = connectToPackage(original, isInApp)
    const content = `${writeFirstLine(original)}\n${code}`

    return {
      path,
      destination,
      content,
      copyState: readCopyState(destination, content),
    }
  })
}

// Says to people whose file it is. The command also knows its own copies by it,
// because some of them import nothing from the package.
function writeFirstLine(original: string) {
  const name = readWholeName(original)

  return `// From '${PACKAGE}/${name}'. This file is yours to change.`
}

// An app that has its own button sees that button everywhere, also inside the
// other components it added.
function connectToPackage(
  original: string,
  isInApp: (name: string) => boolean,
) {
  return connectImports(original, function findCopyOrPackage(importedFile) {
    const name = readWholeName(importedFile)

    if (isInApp(name)) {
      return `./${name}`
    }

    return writePackagePath(importedFile)
  })
}

// Every icon is a file of its own, so an app only gets the ones it shows.
const FOLDERS_OF_ICONS = [
  { folder: 'single', ending: '-glyph', published: 'icons' },
  { folder: 'moving', ending: '-moving', published: 'moving-icons' },
]

// How a button moves when it is pressed. People pick one by its name.
export const PRESS_MOVEMENTS = ['liquid', 'jelly', 'key', 'ink', 'magnet']

// What people use by name is touchmade/button, and a single icon is
// touchmade/icons/bell. What only belongs to a component is
// touchmade/parts/button-pose.
export function writePackagePath(kitFile: string) {
  const name = readWholeName(kitFile)

  if (PRESS_MOVEMENTS.includes(name)) {
    return `${PACKAGE}/press-movements/${name}`
  }

  const folderName = basename(dirname(kitFile))
  const iconFolder = FOLDERS_OF_ICONS.find(function holdsIcon(icons) {
    return icons.folder == folderName && name.endsWith(icons.ending)
  })

  if (iconFolder != null) {
    const iconName = name.slice(0, -iconFolder.ending.length)

    return `${PACKAGE}/${iconFolder.published}/${iconName}`
  }

  // What every component needs has the shortest import.
  if (name == PACKAGE) {
    return PACKAGE
  }

  if (publishedPaths.includes(`./${name}`)) {
    return `${PACKAGE}/${name}`
  }

  return `${PACKAGE}/parts/${name}`
}

// The names people can add: "button", and not "parts/button-pose".
export function listPublishedNames() {
  return publishedPaths
    .filter(function hasAName(path) {
      return path != '.'
    })
    .map(function dropDot(path) {
      return path.replace('./', '')
    })
    .filter(function isNoPart(name) {
      return name.includes('/') == false
    })
}

// The packages that these components need in the app.
export function listNeededPackages({
  names,
  sourceDirectory,
  destinationDirectory,
}: CopyRequest) {
  const neededPackages = []

  if (hasEveryPart(destinationDirectory) == false) {
    neededPackages.push(PACKAGE)
  }

  const drawsWithSvg = names.some(function needsIt(name) {
    return needsSvg(sourceDirectory, name)
  })

  if (drawsWithSvg) {
    neededPackages.push('react-native-svg')
  }

  return neededPackages
}

function findOwnCopy(name: string, componentsFolder: string) {
  const places = [
    join(componentsFolder, `${name}.tsx`),
    join(componentsFolder, `${name}.ts`),
  ]

  return places.find(existsSync)
}

// Since version 5 every copy imports from the package. The app can also have a
// button of its own that has nothing to do with this kit.
export function isCopyOfComponent(filePath: string) {
  const code = readFileSync(filePath, 'utf8')

  return code.includes(`'${PACKAGE}/`) || code.includes(`"${PACKAGE}/`)
}

// How a file in the app compares with the code that would be written there.
export function readCopyState(destination: string, content: string): CopyState {
  if (existsSync(destination) == false) {
    return 'missing'
  }

  if (readFileSync(destination, 'utf8') == content) {
    return 'same'
  }

  return 'changed'
}

interface CopiesToWrite extends CopyRequest {
  isReplacing?: boolean
}

export function copyComponents({ isReplacing, ...copyRequest }: CopiesToWrite) {
  const written: string[] = []
  const kept: string[] = []

  for (const copy of planComponentCopies(copyRequest)) {
    if (copy.copyState == 'same') {
      continue
    }

    if (copy.copyState == 'changed' && isReplacing != true) {
      kept.push(copy.destination)
      continue
    }

    mkdirSync(dirname(copy.destination), { recursive: true })
    writeFileSync(copy.destination, copy.content)
    written.push(copy.destination)
  }

  return { written, kept, connected: connectOwnCopies(copyRequest) }
}

// A component that was added earlier took the button from the package. Now that
// the app has its own, that component uses it too. Gives the changed files.
function connectOwnCopies({ destinationDirectory }: CopyRequest) {
  if (
    hasEveryPart(destinationDirectory) ||
    existsSync(destinationDirectory) == false
  ) {
    return []
  }

  const copies = readdirSync(destinationDirectory)
    .filter(function isCode(fileName) {
      return fileName.endsWith('.tsx') || fileName.endsWith('.ts')
    })
    .map(function addFolder(fileName) {
      return join(destinationDirectory, fileName)
    })
    .filter(isCopyOfComponent)

  const namesInApp = copies.map(readComponentName)
  const connected: string[] = []

  for (const filePath of copies) {
    const code = readFileSync(filePath, 'utf8')
    let connectedCode = code

    for (const name of namesInApp) {
      // A button that is built on the one of the package can't import itself.
      if (name == readComponentName(filePath)) {
        continue
      }

      connectedCode = connectedCode
        .replaceAll(`'${PACKAGE}/${name}'`, `'./${name}'`)
        .replaceAll(`"${PACKAGE}/${name}"`, `"./${name}"`)
    }

    if (connectedCode != code) {
      writeFileSync(filePath, connectedCode)
      connected.push(filePath)
    }
  }

  return connected
}
