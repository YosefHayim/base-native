// Where the components of an app lie. The app can say it in touchmade.json, so
// that every command finds them from any folder of the app.
import { existsSync, realpathSync, statSync, writeFileSync } from 'node:fs'
import { dirname, join, relative, resolve, sep } from 'node:path'

import {
  findAppRoot,
  isInside,
  listFoldersUpwards,
  readJson,
} from '../app-files.mjs'
import { listPlacesOfCopies } from '../move-old-files.mjs'

export const SETTINGS_FILE = 'touchmade.json'

const USUAL_PLACE = join('components', 'ui')

// Gives { place }, or { problem } when nobody can know which folder is meant.
export function findComponentsPlace({ folder, typedPath }) {
  if (typedPath != null) {
    return checkPlace(folder, resolve(folder, typedPath))
  }

  const settingsFile = findSettingsFile(folder)

  if (settingsFile != null) {
    return readPlaceInSettings(folder, settingsFile)
  }

  const places = listPlacesOfCopies(folder)

  if (places.length > 1) {
    return {
      problem: [
        'Your app has these components in several places:',
        ...places,
        'Say which one you mean, such as:',
        `npx touchmade init --path ${relative(folder, places[0])}`,
      ].join('\n'),
    }
  }

  return checkPlace(folder, places[0] ?? join(folder, USUAL_PLACE))
}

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
function checkPlace(folder, place) {
  const appRoot = realpathSync(findAppRoot(folder))
  const existingFolder = listFoldersUpwards(place).find(existsSync)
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

// A new Expo app keeps its code in src, an older one beside its package.json.
export function pickPlaceForNewApp(appRoot) {
  if (existsSync(join(appRoot, 'src'))) {
    return join(appRoot, 'src', USUAL_PLACE)
  }

  return join(appRoot, USUAL_PLACE)
}

export function writeSettingsFile({ appRoot, place }) {
  const settingsFile = join(appRoot, SETTINGS_FILE)
  const pathInApp = relative(appRoot, place).split(sep).join('/')
  // The folder of the app itself has no path in it.
  const componentsFolder = pathInApp || '.'
  const settings = JSON.stringify({ componentsFolder }, null, 2)

  writeFileSync(settingsFile, `${settings}\n`)

  return settingsFile
}
