import { Buffer } from 'node:buffer'
import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  statSync,
  writeFileSync,
} from 'node:fs'
import { basename, dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import {
  copyEveryComponent,
  listComponentFiles,
  pickComponentFile,
  readCopyState,
} from '../component-files.mjs'
import { readNewNames } from '../renamed-components.mjs'
import { readKitCode } from './kit-code.mjs'
import { DESIGN_FILE, PICKED_FILE, planKitFiles } from './kit-files.mjs'
import { listNewAppFiles } from './new-app-files.mjs'
import { joinPickedFile } from './picked-file.mjs'

const sourceDirectory = fileURLToPath(new URL('..', import.meta.url))

// Puts a kit into the app in this folder. Gives { problem } when nothing could
// be written, or else what was written, what was kept and how to go on.
export function addKitToApp({ code, appFolder, isReplacing }) {
  const { kit, problem } = readKitForThisVersion(code)

  if (problem != null) {
    return { problem }
  }

  const packages = readPackagesOfApp(appFolder)

  if (packages == null) {
    return {
      problem: [
        'There is no app in this folder: its package.json is missing or broken.',
        'Go to the folder of your app, or make a new app:',
        `npx touchmade create my-app --kit ${code}`,
      ].join('\n'),
    }
  }

  const routesFolder = findRoutesFolder(appFolder, packages)
  const isKitTheApp = startsWithKit(appFolder, routesFolder)
  const plan = planKitFiles({ kit, routesFolder, isNewApp: isKitTheApp })
  const { files, missingLines } = joinEarlierPicks({ plan, kit, appFolder })
  const outcome = writeKit({
    plan: { ...plan, files },
    appFolder,
    isReplacing,
  })

  const neededPackages = ['react-native-svg']
  const hasNewDesign =
    outcome.personal.includes(join(appFolder, DESIGN_FILE)) == false

  if (kit.settings.vibration == 'on' && hasNewDesign) {
    neededPackages.push('expo-haptics')
  }

  return {
    ...outcome,
    problem: null,
    missingLines,
    pickedFile: join(appFolder, PICKED_FILE),
    hasRoutes: routesFolder != null,
    isKitTheApp,
    picksWithoutExample: plan.picksWithoutExample,
    missingPackages: neededPackages.filter(function isMissing(name) {
      return packages[name] == null
    }),
  }
}

// An app shows what it had before and the new picks.
function joinEarlierPicks({ plan, kit, appFolder }) {
  const pickedFile = join(appFolder, PICKED_FILE)

  if (existsSync(pickedFile) == false) {
    return { files: plan.files, missingLines: [] }
  }

  const { content, missingLines } = joinPickedFile({
    earlierContent: readFileSync(pickedFile, 'utf8'),
    names: kit.picks,
  })

  return {
    files: plan.files.map(function takeJoinedList(file) {
      if (file.path == PICKED_FILE) {
        // It holds everything that was there, so nothing is lost.
        return { path: PICKED_FILE, content, isJoined: true }
      }

      return file
    }),
    missingLines,
  }
}

// Makes a new app with a kit in it. Its packages are not installed yet.
export function createAppWithKit({ code, appFolder, packageManager }) {
  const { kit, problem } = readKitForThisVersion(code)

  if (problem != null) {
    return { problem }
  }

  if (existsSync(appFolder) && statSync(appFolder).isDirectory() == false) {
    return {
      problem: `${appFolder} is a file. Choose another name for your app.`,
    }
  }

  const kitPlan = planKitFiles({ kit, routesFolder: 'app', isNewApp: true })
  const newAppFiles = listNewAppFiles({
    appName: basename(resolve(appFolder)),
    code: code.trim().toLowerCase(),
    settings: kit.settings,
    packageManager,
  })
  const plan = { ...kitPlan, files: [...newAppFiles, ...kitPlan.files] }

  if (hasOtherFiles(appFolder, plan)) {
    return {
      problem: [
        `The folder ${appFolder} already has files in it.`,
        'Choose another name. Is it an app already? Then go into it, and run:',
        `npx touchmade add --kit ${code}`,
      ].join('\n'),
    }
  }

  writeKit({ plan, appFolder, isReplacing: false })

  return { problem: null, picksWithoutExample: plan.picksWithoutExample }
}

const FILES_OF_GIT_AND_MAC = ['.git', '.DS_Store']

// Files that this command wrote before it was interrupted don't count, so the
// same command goes on where it stopped.
function hasOtherFiles(appFolder, plan) {
  if (existsSync(appFolder) == false) {
    return false
  }

  const plannedFiles = new Map(
    plan.files.map(function readContent({ path, content }) {
      return [join(appFolder, path), Buffer.from(content)]
    }),
  )

  for (const name of plan.componentNames) {
    for (const sourceFile of listComponentFiles(sourceDirectory, name)) {
      const destination = join(
        appFolder,
        'components',
        'ui',
        basename(sourceFile),
      )

      plannedFiles.set(destination, readFileSync(sourceFile))
    }
  }

  const topEntries = readdirSync(appFolder).filter(function counts(name) {
    return FILES_OF_GIT_AND_MAC.includes(name) == false
  })

  return topEntries.some(function hasAnotherFile(name) {
    return listFilesIn(join(appFolder, name)).some(
      function isAnother(filePath) {
        const planned = plannedFiles.get(filePath)

        return planned == null || readCopyState(filePath, planned) == 'changed'
      },
    )
  })
}

function listFilesIn(path) {
  if (statSync(path).isDirectory() == false) {
    return [path]
  }

  return readdirSync(path, { recursive: true, withFileTypes: true })
    .filter(function isNoFolder(entry) {
      return entry.isDirectory() == false
    })
    .map(function writePath(entry) {
      return join(entry.parentPath, entry.name)
    })
}

// A choice keeps its place in every code, also when its component is gone.
function readKitForThisVersion(code) {
  const { kit, problem } = readKitCode(code)

  if (problem != null) {
    return { kit, problem }
  }

  const picks = readNewNames(kit.picks)
  const goneNames = picks.filter(function isGone(name) {
    return pickComponentFile(name, sourceDirectory) == null
  })

  if (goneNames.length > 0) {
    const problemWithGoneNames = [
      `This version of Touchmade has no ${goneNames.join(', ')}.`,
      'Open your kit, change these picks and copy the new code:',
      `https://touchmade.dev/design?kit=${code}`,
    ].join('\n')

    return { kit: null, problem: problemWithGoneNames }
  }

  return { kit: { ...kit, picks }, problem: null }
}

function readPackagesOfApp(appFolder) {
  const packageFile = join(appFolder, 'package.json')

  if (existsSync(packageFile) == false) {
    return null
  }

  try {
    const { dependencies, devDependencies } = JSON.parse(
      readFileSync(packageFile, 'utf8'),
    )

    return { ...devDependencies, ...dependencies }
  } catch {
    return null
  }
}

// Null for an app without Expo Router.
function findRoutesFolder(appFolder, packages) {
  if (packages['expo-router'] == null) {
    return null
  }

  const folder = ['src/app', 'app'].find(function isThere(routesFolder) {
    return existsSync(join(appFolder, routesFolder))
  })

  return folder ?? null
}

// An app from `touchmade create` opens with its kit, not under /kit.
function startsWithKit(appFolder, routesFolder) {
  if (routesFolder == null) {
    return false
  }

  const screenRoute = join(appFolder, routesFolder, '[screen].tsx')

  return (
    existsSync(screenRoute) &&
    readFileSync(screenRoute, 'utf8').includes('/kit/picked')
  )
}

// The connection to a server and the design of an app are the work of a person,
// so no option replaces them.
function isPersonal(path) {
  return path == DESIGN_FILE || path.startsWith('kit/data/')
}

function writeKit({ plan, appFolder, isReplacing }) {
  const written = []
  const kept = []
  const personal = []

  for (const { path, content, isJoined } of plan.files) {
    const destination = join(appFolder, ...path.split('/'))
    const copyState = readCopyState(destination, Buffer.from(content))

    if (copyState == 'same') {
      continue
    }

    if (copyState == 'changed' && isPersonal(path)) {
      personal.push(destination)
      continue
    }

    if (copyState == 'changed' && isReplacing == false && isJoined != true) {
      kept.push(destination)
      continue
    }

    mkdirSync(dirname(destination), { recursive: true })
    writeFileSync(destination, content)
    written.push(destination)
  }

  const components = copyEveryComponent({
    names: plan.componentNames,
    sourceDirectory,
    destinationDirectory: join(appFolder, 'components', 'ui'),
    isReplacing,
  })

  return {
    written: [...written, ...components.written],
    kept: [...kept, ...components.kept],
    personal,
  }
}
