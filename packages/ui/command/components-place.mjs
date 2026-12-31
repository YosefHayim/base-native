// Where the components of an app lie. The app can say it in touchmade.json, so
// that every command finds them from any folder of the app.
import {
  existsSync,
  lstatSync,
  readdirSync,
  realpathSync,
  statSync,
  writeFileSync,
} from 'node:fs'
import { basename, dirname, join, relative, resolve, sep } from 'node:path'

import {
  findAppRoot,
  isInside,
  listFoldersUpwards,
  readJson,
} from './app-files.mjs'

/**
 * @typedef {{ place: string, problem?: undefined }
 *   | { place?: undefined, problem: string }} FoundPlace
 */

export const SETTINGS_FILE = 'touchmade.json'

const USUAL_PLACE = join('components', 'ui')

// Every component brings it.
const DESIGN_FILE = 'design-provider.tsx'

const FOLDERS_OF_TOOLS = [
  'node_modules',
  '.git',
  '.expo',
  '.next',
  '.turbo',
  '.cache',
  '.yarn',
]

// They only mean this beside a package.json. Deeper, "android" is a name like any.
const BUILT_FOLDERS_OF_AN_APP = ['ios', 'android', 'dist']

// Every components/ui of the app that has copies already. The one in this folder
// counts before all others.
/** @param {string} folder */
export function listPlacesOfCopies(folder) {
  const placeHere = join(folder, USUAL_PLACE)

  if (holdsCopies(placeHere)) {
    return [placeHere]
  }

  const appRoot = findAppRoot(folder)
  const places = listDesignFiles(appRoot, appRoot)
    .map(function findComponentsFolder(designFile) {
      const folderOfFile = dirname(designFile)

      if (basename(folderOfFile) == 'design') {
        return dirname(folderOfFile)
      }

      return folderOfFile
    })
    .filter(function isComponentsFolder(place) {
      return place.toLowerCase().endsWith(USUAL_PLACE)
    })

  return [...new Set(places)]
}

/** @param {string} componentsFolder */
function holdsCopies(componentsFolder) {
  return ['.', 'design'].some(function hasDesign(folder) {
    return existsSync(join(componentsFolder, folder, DESIGN_FILE))
  })
}

// The design files of this app. Links and other packages of a repository are not
// part of it.
/**
 * @param {string} folder
 * @param {string} appRoot
 * @returns {string[]}
 */
function listDesignFiles(folder, appRoot) {
  const entries = readdirSync(folder, { withFileTypes: true })
  const isPackage = entries.some(function isPackageFile({ name }) {
    return name == 'package.json'
  })

  if (isPackage && folder != appRoot) {
    return []
  }

  return entries.flatMap(function listEntry(entry) {
    const path = join(folder, entry.name)

    if (entry.isDirectory()) {
      const isBuilt = isPackage && BUILT_FOLDERS_OF_AN_APP.includes(entry.name)

      if (FOLDERS_OF_TOOLS.includes(entry.name) || isBuilt) {
        return []
      }

      return listDesignFiles(path, appRoot)
    }

    if (entry.isFile() && entry.name == DESIGN_FILE) {
      return [path]
    }

    return []
  })
}

// Gives { place }, or { problem } when nobody can know which folder is meant.
/**
 * @param {object} search
 * @param {string} search.folder
 * @param {string | undefined} [search.typedPath]
 * @returns {FoundPlace}
 */
export function findComponentsPlace({ folder, typedPath }) {
  if (typedPath != null) {
    return checkPlace(folder, resolve(folder, typedPath))
  }

  const settingsFile = findSettingsFile(folder)

  if (settingsFile != null) {
    return readPlaceInSettings(folder, settingsFile)
  }

  const places = listPlacesOfCopies(folder)

  const [firstPlace, secondPlace] = places

  if (firstPlace != null && secondPlace != null) {
    return {
      problem: [
        'Your app has these components in several places:',
        ...places,
        'Say which one you mean, such as:',
        `npx touchmade init --path ${relative(folder, firstPlace)}`,
      ].join('\n'),
    }
  }

  return checkPlace(
    folder,
    firstPlace ?? pickPlaceForNewApp(findAppRoot(folder)),
  )
}

/** @param {string} folder */
export function findSettingsFile(folder) {
  const appRoot = findAppRoot(folder)
  const foldersOfTheApp = listFoldersUpwards(folder).filter(
    function isInTheApp(above) {
      return isInside(appRoot, above)
    },
  )

  const folderWithSettings = foldersOfTheApp.find(function hasSettings(above) {
    return existsSync(join(above, SETTINGS_FILE))
  })

  if (folderWithSettings == null) {
    return null
  }

  return join(folderWithSettings, SETTINGS_FILE)
}

/**
 * @param {string} folder
 * @param {string} settingsFile
 * @returns {FoundPlace}
 */
function readPlaceInSettings(folder, settingsFile) {
  const componentsFolder = readJson(settingsFile)?.componentsFolder

  if (typeof componentsFolder != 'string' || componentsFolder == '') {
    return {
      problem: [
        `${settingsFile} doesn't say where your components are.`,
        'To write it again: npx touchmade init --force',
      ].join('\n'),
    }
  }

  return checkPlace(folder, resolve(dirname(settingsFile), componentsFolder))
}

// A link can lead out of the app too, so the nearest real folder counts.
/**
 * @param {string} folder
 * @param {string} place
 * @returns {FoundPlace}
 */
function checkPlace(folder, place) {
  const appRoot = realpathSync(findAppRoot(folder))
  const existingFolder = listFoldersUpwards(place).find(existsSync)

  // Such as a Windows drive that is not there.
  if (existingFolder == null) {
    return { problem: `There is no folder that could hold ${place}.` }
  }

  const realFolder = realpathSync(existingFolder)

  if (statSync(realFolder).isDirectory() == false) {
    return {
      problem: `${realFolder} is a file, so no components can go there.`,
    }
  }

  if (isInside(appRoot, realFolder)) {
    return { place }
  }

  return {
    problem: [
      `${place} leads to ${realFolder}, outside this app.`,
      'This command only changes the app it runs in. Run it in the app or',
      'package that this folder belongs to.',
    ].join('\n'),
  }
}

// A folder inside the components can be a link too, and so can a single file.
// Gives the first problem, or null when every file can be written.
/**
 * @param {string} folder
 * @param {readonly string[]} destinations
 */
export function findWriteProblem(folder, destinations) {
  for (const destination of destinations) {
    const { problem } = checkPlace(folder, dirname(destination))

    if (problem != null) {
      return problem
    }

    const deadLink = listFoldersUpwards(destination).find(isDeadLink)

    if (deadLink != null) {
      return `${deadLink} is a link to something that is gone.`
    }

    const fileProblem = findFileProblem(folder, destination)

    if (fileProblem != null) {
      return fileProblem
    }
  }

  return null
}

/** @param {string} path */
function isDeadLink(path) {
  const entry = lstatSync(path, { throwIfNoEntry: false })

  return entry?.isSymbolicLink() && existsSync(path) == false
}

/**
 * @param {string} folder
 * @param {string} destination
 */
function findFileProblem(folder, destination) {
  if (existsSync(destination) == false) {
    return null
  }

  if (statSync(destination).isDirectory()) {
    return `${destination} is a folder, so the file can't go there.`
  }

  const appRoot = realpathSync(findAppRoot(folder))
  const realFile = realpathSync(destination)

  if (isInside(appRoot, realFile)) {
    return null
  }

  return `${destination} is a link to ${realFile}, outside this app.`
}

// A new Expo app keeps its code in src, an older one beside its package.json.
/** @param {string} appRoot */
export function pickPlaceForNewApp(appRoot) {
  const placeInSource = join(appRoot, 'src', USUAL_PLACE)
  const placeInRoot = join(appRoot, USUAL_PLACE)

  if (existsSync(join(appRoot, 'src')) == false) {
    return placeInRoot
  }

  if (existsSync(placeInRoot) && existsSync(placeInSource) == false) {
    return placeInRoot
  }

  return placeInSource
}

/**
 * @param {object} saved
 * @param {string} saved.appRoot
 * @param {string} saved.place
 */
export function writeSettingsFile({ appRoot, place }) {
  const settingsFile = join(appRoot, SETTINGS_FILE)
  const pathInApp = relative(appRoot, place).split(sep).join('/')
  // The folder of the app itself has no path in it.
  const componentsFolder = pathInApp || '.'
  const settings = JSON.stringify({ componentsFolder }, null, 2)

  writeFileSync(settingsFile, `${settings}\n`)

  return settingsFile
}
