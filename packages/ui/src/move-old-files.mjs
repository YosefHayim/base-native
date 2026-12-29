// Until version 3 every file lay directly in components/ui. Since version 4 the
// files lie in folders. This moves the files of an app into them, with
// everything somebody changed in them, and corrects the imports.
import {
  accessSync,
  constants,
  existsSync,
  lstatSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  realpathSync,
  renameSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs'
import { basename, dirname, join } from 'node:path'

import {
  findAppRoot,
  isCodeFile,
  isFileWithThisName,
  isInside,
  listCodeFiles,
  listCodeFilesIn,
  writeWithRealCapitals,
} from './app-files.mjs'
import {
  correctPaths,
  createShortcutReader,
  ENDINGS_AN_IMPORT_LEAVES_OUT,
  listMeantPaths,
  listQuotedParts,
  listWaysToWrite,
} from './app-imports.mjs'
import { listComponentFiles, listComponentFolders } from './component-files.mjs'
import { FILES_OF_VERSION_3 } from './files-of-version-3.mjs'
import { listLinesWithOldPlaces } from './lines-with-old-places.mjs'

const PLATFORMS = ['ios', 'android', 'native', 'web']

// The path of every file that this version copies, such as "buttons/button.tsx".
function listKitPaths(sourceDirectory) {
  return listComponentFolders(sourceDirectory)
    .flatMap(function listPaths(folder) {
      return readdirSync(join(sourceDirectory, folder)).map(
        function addFolder(fileName) {
          return join(folder, fileName)
        },
      )
    })
    .filter(function isShipped(path) {
      const isCode = path.endsWith('.ts') || path.endsWith('.tsx')

      return isCode && path.includes('.test.') == false
    })
}

// The files that a file imports from its own folder, also for the web.
function listImportedNeighbours(file, readShortcuts) {
  const folder = dirname(file)

  return listQuotedParts(readFileSync(file, 'utf8'))
    .flatMap(function findPaths({ text }) {
      const paths = listMeantPaths(text, { folder, readShortcuts }).map(
        function readPath({ path }) {
          return path
        },
      )

      // Nobody has to know the shortcut of "@/components/ui/text".
      if (text.includes('components/ui/')) {
        paths.push(join(folder, text.split('components/ui/').at(-1)))
      }

      return paths
    })
    .flatMap(function listFiles(path) {
      return ENDINGS_AN_IMPORT_LEAVES_OUT.map(function addEnding(ending) {
        return `${path}${ending}`
      })
    })
}

// Finds what lies directly in components/ui under the name of a file of the kit.
// An app can have such a file of its own, like the collapsible.tsx of a new Expo
// app. A file of Touchmade was in version 3, and imports its neighbours, or they
// import it.
//
// newPlaces has the files to move, and knownPlaces also the ones that lie in their
// folder already, because an earlier move was interrupted.
function findOldFiles({
  sourceDirectory,
  destinationDirectory,
  readShortcuts,
}) {
  const newPlaces = new Map()
  const knownPlaces = new Map()
  const filesWithNewNames = []

  for (const path of listKitPaths(sourceDirectory)) {
    const oldPlace = join(destinationDirectory, basename(path))
    const newPlace = join(destinationDirectory, path)

    const wasInVersion3 = FILES_OF_VERSION_3.includes(basename(path))

    if (wasInVersion3 == false) {
      if (isFileWithThisName(oldPlace)) {
        filesWithNewNames.push(oldPlace)
      }
    } else if (isFileWithThisName(oldPlace)) {
      newPlaces.set(oldPlace, newPlace)
      knownPlaces.set(oldPlace, newPlace)
    } else if (existsSync(oldPlace) == false && existsSync(newPlace)) {
      knownPlaces.set(oldPlace, newPlace)
    }
  }

  const filesOfTouchmade = new Set()

  for (const oldPlace of newPlaces.keys()) {
    for (const neighbour of listImportedNeighbours(oldPlace, readShortcuts)) {
      if (knownPlaces.has(neighbour)) {
        filesOfTouchmade.add(oldPlace)
        filesOfTouchmade.add(neighbour)
      }
    }
  }

  // The last file of an interrupted move has no neighbours any more.
  for (const [oldPlace, newPlace] of newPlaces) {
    const correctedCode = correctPaths({
      ...readCode(oldPlace),
      newFile: newPlace,
      newPlaces: knownPlaces,
      oldPaths: new Set(),
      readShortcuts,
    })

    if (hasCode(newPlace, correctedCode)) {
      filesOfTouchmade.add(oldPlace)
    }
  }

  const filesWithOldNames = [...newPlaces.keys()].filter(
    function isNotFromTouchmade(oldPlace) {
      return filesOfTouchmade.has(oldPlace) == false
    },
  )

  for (const fileOfTheApp of filesWithOldNames) {
    newPlaces.delete(fileOfTheApp)
    knownPlaces.delete(fileOfTheApp)
  }

  const filesForOnePlatform = findFilesForOnePlatform(knownPlaces)

  for (const [oldPlace, newPlace] of filesForOnePlatform) {
    knownPlaces.set(oldPlace, newPlace)

    if (existsSync(oldPlace)) {
      newPlaces.set(oldPlace, newPlace)
    }
  }

  return {
    newPlaces,
    knownPlaces,
    filesForOnePlatform,
    filesOfTheApp: [...filesWithOldNames, ...filesWithNewNames].filter(
      function stays(file) {
        return newPlaces.has(file) == false
      },
    ),
  }
}

// Somebody can have a button.ios.tsx of their own beside our button.tsx. It only
// counts while both lie in the same folder.
function findFilesForOnePlatform(knownPlaces) {
  const filesForOnePlatform = new Map()

  for (const [oldPlace, newPlace] of knownPlaces) {
    const [name] = basename(oldPlace).split('.')

    for (const platform of PLATFORMS) {
      for (const ending of ['tsx', 'ts', 'jsx', 'js']) {
        const fileName = `${name}.${platform}.${ending}`
        const place = join(dirname(oldPlace), fileName)
        const placeInFolder = join(dirname(newPlace), fileName)
        const isThere = isFileWithThisName(place) || existsSync(placeInFolder)

        if (isThere && knownPlaces.has(place) == false) {
          filesForOnePlatform.set(place, placeInFolder)
        }
      }
    }
  }

  return filesForOnePlatform
}

function readCode(file) {
  return { file, code: readFileSync(file, 'utf8') }
}

function hasCode(file, code) {
  return existsSync(file) && readFileSync(file, 'utf8') == code
}

// What already lies directly in components/ui under the name of a file that
// these components bring: files of an older version, and files of the app.
export function findSameNames({
  names,
  sourceDirectory,
  destinationDirectory: typedDirectory,
}) {
  const destinationDirectory = writeWithRealCapitals(typedDirectory)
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

  const { newPlaces, filesOfTheApp } = findOldFiles({
    sourceDirectory,
    destinationDirectory,
    readShortcuts: createShortcutReader(findAppRoot(destinationDirectory)),
  })

  return {
    oldCopies: [...newPlaces.keys()].filter(isNeeded),
    filesOfTheApp: filesOfTheApp.filter(isNeeded),
  }
}

// Null when components/ui lies in the app, and the folder it leads to otherwise.
export function findPlaceOutsideTheApp(folder) {
  const destinationDirectory = join(folder, 'components', 'ui')

  if (existsSync(destinationDirectory) == false) {
    return null
  }

  const realPlace = realpathSync(destinationDirectory)

  if (isInside(realpathSync(findAppRoot(folder)), realPlace)) {
    return null
  }

  return realPlace
}

// Every components/ui of the app that has copies already. The one in this folder
// counts before all others.
export function listPlacesOfCopies(folder) {
  const placeHere = join(folder, 'components', 'ui')

  if (holdsCopies(placeHere)) {
    return [placeHere]
  }

  const appRoot = findAppRoot(folder)
  const places = listCodeFilesIn(appRoot, { appRoot, isOfThisApp: true })
    .filter(function isDesignOfTheApp({ file, isOfThisApp }) {
      return isOfThisApp && basename(file) == DESIGN_FILE
    })
    .map(function findComponentsFolder({ file }) {
      const folderOfFile = dirname(file)

      if (basename(folderOfFile) == 'design') {
        return dirname(folderOfFile)
      }

      return folderOfFile
    })
    .filter(function isComponentsFolder(place) {
      return place.toLowerCase().endsWith(join('components', 'ui'))
    })

  // An interrupted move has the design in both places.
  return [...new Set(places)]
}

// Every component brings it.
const DESIGN_FILE = 'design-provider.tsx'

function holdsCopies(componentsFolder) {
  return ['.', 'design'].some(function hasDesign(folder) {
    return existsSync(join(componentsFolder, folder, DESIGN_FILE))
  })
}

// Moves the files of version 3 that lie directly in this folder. Everything that
// can go wrong is checked before the first change, and then comes in { problem }.
//
// First every file is copied to its new place, then the app's imports change, and
// the old files go last. So no import of the app leads nowhere after any step, and
// another move can go on wherever this one was interrupted.
//
// The last step looks for every old place that is still named somewhere.
export function moveOldFiles({
  sourceDirectory,
  destinationDirectory: typedDirectory,
}) {
  if (existsSync(typedDirectory) == false) {
    return {
      moved: [],
      movedForOnePlatform: [],
      corrected: [],
      broken: [],
      worthALook: [],
    }
  }

  const realPlace = realpathSync(typedDirectory)

  if (realPlace != typedDirectory) {
    return {
      problem: [
        `${typedDirectory} is a link to ${realPlace}.`,
        'Put the folder itself there, then run this again.',
      ].join('\n'),
    }
  }

  const destinationDirectory = writeWithRealCapitals(typedDirectory)
  const appRoot = findAppRoot(destinationDirectory)
  const readShortcuts = createShortcutReader(appRoot)
  const { newPlaces, knownPlaces, filesForOnePlatform } = findOldFiles({
    sourceDirectory,
    destinationDirectory,
    readShortcuts,
  })
  const move = {
    newPlaces: knownPlaces,
    oldPaths: new Set([...knownPlaces.keys()].flatMap(listWaysToWrite)),
    componentsFolder: destinationDirectory,
    readShortcuts,
  }

  const copies = [...newPlaces].map(function readCopy([oldPlace, newPlace]) {
    const source = readCode(oldPlace)

    return {
      oldPlace,
      newPlace,
      correctedCode: correctPaths({ ...move, ...source, newFile: newPlace }),
    }
  })

  const correctedFiles = correctOtherFiles({
    files: listCodeFiles(appRoot).filter(function staysHere({ file }) {
      return newPlaces.has(file) == false
    }),
    move,
  })

  const problem = findProblem({ copies, correctedFiles, destinationDirectory })

  if (problem != null) {
    return { problem }
  }

  for (const { oldPlace, newPlace, correctedCode } of copies) {
    if (existsSync(newPlace) == false) {
      mkdirSync(dirname(newPlace), { recursive: true })
      writeWholeFile(newPlace, correctedCode, oldPlace)
    }
  }

  for (const { file, correctedCode } of correctedFiles) {
    writeWholeFile(file, correctedCode, file)
  }

  for (const { oldPlace } of copies) {
    rmSync(oldPlace)
  }

  const files = listCodeFiles(appRoot).map(function readFile({ file }) {
    return file
  })

  return {
    moved: [...newPlaces.values()],
    movedForOnePlatform: [...filesForOnePlatform]
      .filter(function wasMovedNow([oldPlace]) {
        return newPlaces.has(oldPlace)
      })
      .map(function readNewPlace([, newPlace]) {
        return newPlace
      }),
    corrected: correctedFiles.map(function readFile({ file }) {
      return file
    }),
    ...listLinesWithOldPlaces({ files, move }),
  }
}

// Only the code of this app. Settings and other packages are never changed.
function correctOtherFiles({ files, move }) {
  return files
    .filter(function canChange({ file, isOfThisApp }) {
      return isOfThisApp && isCodeFile(file)
    })
    .map(function correct({ file }) {
      const source = readCode(file)
      const correctedCode = correctPaths({ ...move, ...source, newFile: file })

      return { file, correctedCode, isChanged: correctedCode != source.code }
    })
    .filter(function needsCorrection({ isChanged }) {
      return isChanged
    })
}

// A half-written file would break the app, so it gets its name when it is whole.
function writeWholeFile(file, code, fileWithTheRights) {
  const unfinishedFile = `${file}.touchmade`

  writeFileSync(unfinishedFile, code, {
    mode: statSync(fileWithTheRights).mode,
  })
  renameSync(unfinishedFile, file)
}

function findProblem({ copies, correctedFiles, destinationDirectory }) {
  const filesInBothPlaces = copies.filter(function isAnotherFile({
    newPlace,
    correctedCode,
  }) {
    return existsSync(newPlace) && hasCode(newPlace, correctedCode) == false
  })

  // Nobody but the owner knows which of the two is the right one.
  if (filesInBothPlaces.length > 0) {
    return [
      'These files are in two places:',
      ...filesInBothPlaces.map(function nameBoth({ oldPlace, newPlace }) {
        return `${oldPlace}\n${newPlace}\n`
      }),
      'Is one of the two your own component? Then give it another name.',
      'Are both from Touchmade? Then keep the one with your changes.',
      'Then run this again.',
    ].join('\n')
  }

  const links = copies.map(readOldPlace).filter(function isLink(oldPlace) {
    return lstatSync(oldPlace).isSymbolicLink()
  })

  if (links.length > 0) {
    return [
      'These are links to files somewhere else:',
      ...links,
      '',
      'Put the files themselves there, then run this again.',
    ].join('\n')
  }

  const newFolders = new Set(
    copies.map(function readFolder({ newPlace }) {
      return dirname(newPlace)
    }),
  )
  const foldersInTheWay = [...newFolders].filter(function isTaken(newFolder) {
    return existsSync(newFolder) && isFolderWithThisName(newFolder) == false
  })

  if (foldersInTheWay.length > 0) {
    return [
      'Something of yours already has the name of these new folders:',
      ...foldersInTheWay,
      '',
      'Give yours another name, then run this again.',
    ].join('\n')
  }

  const changingPlaces = [
    ...copies.map(readOldPlace),
    ...correctedFiles.flatMap(function listPlaces({ file }) {
      return [file, dirname(file)]
    }),
    ...[...newFolders].filter(existsSync),
  ]

  if (copies.length > 0) {
    changingPlaces.push(destinationDirectory)
  }

  const lockedPlaces = [...new Set(changingPlaces)].filter(isLocked)

  if (lockedPlaces.length > 0) {
    return [
      'These can not be changed, because they are locked or read-only:',
      ...lockedPlaces,
      '',
      'Unlock them, then run this again.',
    ].join('\n')
  }

  return null
}

function readOldPlace({ oldPlace }) {
  return oldPlace
}

// A Mac also finds "Buttons" as "buttons".
function isFolderWithThisName(folder) {
  return readdirSync(dirname(folder), { withFileTypes: true }).some(
    function isIt(entry) {
      return entry.name == basename(folder) && entry.isDirectory()
    },
  )
}

function isLocked(path) {
  try {
    accessSync(path, constants.W_OK)

    return false
  } catch {
    return true
  }
}
