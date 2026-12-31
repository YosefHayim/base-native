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
import { basename, dirname, join, relative } from 'node:path'

import {
  findComponentFile,
  listKnownComponentFiles,
  listVersions,
  needsSvg,
  readComponentName,
  readRelativeImport,
} from './component-files.mjs'

/**
 * @typedef {object} CopyRequest
 * @property {readonly string[]} names
 * @property {string} sourceDirectory
 * @property {string} destinationDirectory
 */

/**
 * @typedef {'missing' | 'same' | 'changed'} CopyState
 */

/**
 * @typedef {object} ComponentCopy
 * @property {string} path
 * @property {string} destination
 * @property {string} content
 * @property {CopyState} copyState
 */

const PACKAGE = 'touchmade'
const PACKAGE_FILE = new URL('../package.json', import.meta.url)
/** @type {{ exports: { [path: string]: unknown } }} */
const packageDetails = JSON.parse(readFileSync(PACKAGE_FILE, 'utf8'))
const publishedPaths = Object.keys(packageDetails.exports)

/** @param {string} componentsFolder */
export function hasEveryPart(componentsFolder) {
  return ['design.ts', 'design-provider.tsx'].some(function isThere(fileName) {
    return existsSync(join(componentsFolder, 'design', fileName))
  })
}

// Where the files of these components go in the app.
/** @param {CopyRequest} copyRequest */
export function listDestinations({
  names,
  sourceDirectory,
  destinationDirectory,
}) {
  const copiesEveryPart = hasEveryPart(destinationDirectory)
  const destinations = names.flatMap(function listForName(name) {
    if (copiesEveryPart) {
      return listKnownComponentFiles(sourceDirectory, name).map(
        function keepFolder(original) {
          return join(destinationDirectory, relative(sourceDirectory, original))
        },
      )
    }

    return listOwnFiles(sourceDirectory, name).map(function dropFolder(file) {
      return join(destinationDirectory, basename(file))
    })
  })

  return [...new Set(destinations)]
}

// Every file that these components bring, with its code, its place in the app and
// how the file there compares with it. Writes nothing.
/**
 * @param {CopyRequest} copyRequest
 * @returns {ComponentCopy[]}
 */
export function planComponentCopies(copyRequest) {
  if (hasEveryPart(copyRequest.destinationDirectory)) {
    return planEveryPart(copyRequest)
  }

  return planOneFileEach(copyRequest)
}

/** @param {CopyRequest} copyRequest */
function planEveryPart({ names, sourceDirectory, destinationDirectory }) {
  const originals = names.flatMap(function listFiles(name) {
    return listKnownComponentFiles(sourceDirectory, name)
  })

  return [...new Set(originals)].map(function planCopy(original) {
    const path = relative(sourceDirectory, original)
    const destination = join(destinationDirectory, path)
    const content = readFileSync(original, 'utf8')

    return {
      path,
      destination,
      content,
      copyState: readCopyState(destination, content),
    }
  })
}

/** @param {CopyRequest} copyRequest */
export function planOneFileEach({
  names,
  sourceDirectory,
  destinationDirectory,
}) {
  /** @param {string} name */
  function isInApp(name) {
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
    const path = basename(original)
    const destination = join(destinationDirectory, path)
    const code = connectToPackage(readFileSync(original, 'utf8'), isInApp)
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
/** @param {string} original */
function writeFirstLine(original) {
  const name = readComponentName(original)

  return `// From '${PACKAGE}/${name}'. This file is yours to change.`
}

// One file, and its version for the web in the rare case that it has one.
/**
 * @param {string} sourceDirectory
 * @param {string} name
 */
function listOwnFiles(sourceDirectory, name) {
  const folder = dirname(findComponentFile(name, sourceDirectory))

  return listVersions(folder, name)
}

// An app that has its own button sees that button everywhere, also inside the
// other components it added.
/**
 * @param {string} code
 * @param {(name: string) => boolean} isInApp
 */
function connectToPackage(code, isInApp) {
  const lines = code.split('\n').map(function connectLine(line) {
    const importPath = readRelativeImport(line)

    if (importPath == null) {
      return line
    }

    const name = basename(importPath)

    if (isInApp(name)) {
      return line.replace(`'${importPath}'`, `'./${name}'`)
    }

    return line.replace(`'${importPath}'`, `'${writePackagePath(importPath)}'`)
  })

  return lines.join('\n')
}

// Every icon is a file of its own, so an app only gets the ones it shows.
const FOLDERS_OF_ICONS = [
  { folder: '/single/', ending: '-glyph', published: 'icons' },
  { folder: '/moving/', ending: '-moving', published: 'moving-icons' },
]

// How a button moves when it is pressed. People pick one by its name.
export const PRESS_MOVEMENTS = ['liquid', 'jelly', 'key', 'ink', 'magnet']

// What people use by name is touchmade/button, and a single icon is
// touchmade/icons/bell. What only belongs to a component is
// touchmade/parts/button-pose.
/** @param {string} importPath */
export function writePackagePath(importPath) {
  const name = basename(importPath)

  if (
    importPath.includes('/press-movements/') &&
    PRESS_MOVEMENTS.includes(name)
  ) {
    return `${PACKAGE}/press-movements/${name}`
  }

  const iconFolder = FOLDERS_OF_ICONS.find(function holdsIcon(icons) {
    return importPath.includes(icons.folder) && name.endsWith(icons.ending)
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
/** @param {CopyRequest} copyRequest */
export function listNeededPackages({
  names,
  sourceDirectory,
  destinationDirectory,
}) {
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

/**
 * @param {string} name
 * @param {string} componentsFolder
 */
function findOwnCopy(name, componentsFolder) {
  const places = [
    join(componentsFolder, `${name}.tsx`),
    join(componentsFolder, `${name}.ts`),
  ]

  return places.find(existsSync)
}

// Since version 5 every copy imports from the package. The app can also have a
// button of its own that has nothing to do with this kit.
/** @param {string} filePath */
export function isCopyOfComponent(filePath) {
  const code = readFileSync(filePath, 'utf8')

  return code.includes(`'${PACKAGE}/`) || code.includes(`"${PACKAGE}/`)
}

// How a file in the app compares with the code that would be written there.
/**
 * @param {string} destination
 * @param {string} content
 * @returns {CopyState}
 */
export function readCopyState(destination, content) {
  if (existsSync(destination) == false) {
    return 'missing'
  }

  if (readFileSync(destination, 'utf8') == content) {
    return 'same'
  }

  return 'changed'
}

/** @param {CopyRequest & { isReplacing?: boolean }} copying */
export function copyComponents({ isReplacing, ...copyRequest }) {
  /** @type {string[]} */
  const written = []
  /** @type {string[]} */
  const kept = []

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
/** @param {CopyRequest} copyRequest */
function connectOwnCopies({ destinationDirectory }) {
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
  /** @type {string[]} */
  const connected = []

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
