import { Buffer } from 'node:buffer'
import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  statSync,
  writeFileSync,
} from 'node:fs'
import { basename, dirname, join, relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

import {
  copyEveryComponent,
  listComponentFiles,
  listDestinations,
  pickComponentFile,
  readCopyState,
} from '../component-files.mjs'
import { findSameNames } from '../move-old-files.mjs'
import { readNewNames } from '../renamed-components.mjs'
import { findWriteProblem } from './components-place.mjs'
import { readKitCode } from './kit-code.mjs'
import {
  COMPONENTS_FOLDER,
  DESIGN_FILE,
  isUntouchedDesign,
  PICKED_FILE,
  planKitFiles,
} from './kit-files.mjs'
import { listNewAppFiles } from './new-app-files.mjs'
import { joinPickedFile } from './picked-file.mjs'

const sourceDirectory = fileURLToPath(new URL('..', import.meta.url))

// Puts a kit into the app in this folder. Gives { problem } when nothing could
// be written, { oldCopies } when files of an older version are in the way, or
// else what was written, what was kept and how to go on.
export function addKitToApp({
  code,
  appFolder,
  destinationDirectory,
  isReplacing,
  isBeside,
}) {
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
  const componentsFolder = relative(appFolder, destinationDirectory)
    .split(sep)
    .join('/')
  const plan = planKitFiles({
    kit,
    routesFolder,
    isNewApp: isKitTheApp,
    componentsFolder,
  })
  const { oldCopies, filesOfTheApp } = findSameNames({
    names: plan.componentNames,
    sourceDirectory,
    destinationDirectory,
  })

  if (oldCopies.length > 0 && isBeside == false) {
    return { problem: null, oldCopies }
  }

  const kitDestinations = plan.files.map(function findDestination({ path }) {
    return join(appFolder, ...path.split('/'))
  })
  const componentDestinations = listDestinations({
    names: plan.componentNames,
    sourceDirectory,
    destinationDirectory,
  })
  const writeProblem = findWriteProblem(appFolder, [
    ...kitDestinations,
    ...componentDestinations,
  ])

  if (writeProblem != null) {
    return { problem: writeProblem }
  }

  const { files, missingLines } = joinEarlierPicks({ plan, kit, appFolder })
  const keptDesign = readKeptDesign({
    plan,
    appFolder,
    componentsFolder,
    isReplacing,
  })
  const outcome = writeKit({
    plan: {
      ...plan,
      files: files.filter(function isToWrite({ path }) {
        return path != DESIGN_FILE || keptDesign == null
      }),
    },
    appFolder,
    destinationDirectory,
    isReplacing,
  })

  const neededPackages = ['react-native-svg']

  if (kit.settings.vibration == 'on' && keptDesign == null) {
    neededPackages.push('expo-haptics')
  }

  return {
    ...outcome,
    problem: null,
    oldCopies: [],
    filesOfTheApp,
    missingLines,
    keptDesign,
    designFile: join(appFolder, DESIGN_FILE),
    needsInstall: hasInstalledPackages(appFolder) == false,
    pickedFile: join(appFolder, PICKED_FILE),
    hasRoutes: routesFolder != null,
    isKitTheApp,
    picksWithoutExample: plan.picksWithoutExample,
    missingPackages: neededPackages.filter(function isMissing(name) {
      return packages[name] == null
    }),
  }
}

// Null when the design of the kit can be written. Otherwise the app keeps its
// own: 'edited' by a person, or 'untouched' since an earlier kit.
function readKeptDesign({ plan, appFolder, componentsFolder, isReplacing }) {
  const designFile = join(appFolder, DESIGN_FILE)

  if (existsSync(designFile) == false) {
    return null
  }

  const earlierDesign = readFileSync(designFile, 'utf8')
  const newDesign = plan.files.find(function isDesign({ path }) {
    return path == DESIGN_FILE
  })

  if (earlierDesign == newDesign.content) {
    return null
  }

  if (isUntouchedDesign(earlierDesign, componentsFolder) == false) {
    return 'edited'
  }

  if (isReplacing) {
    return null
  }

  return 'untouched'
}

// An app in a bigger repository can have its packages in a folder above it.
function hasInstalledPackages(appFolder) {
  if (existsSync(join(appFolder, 'node_modules'))) {
    return true
  }

  const folderAbove = dirname(appFolder)

  return folderAbove != appFolder && hasInstalledPackages(folderAbove)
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

  const kitPlan = planKitFiles({
    kit,
    routesFolder: 'app',
    isNewApp: true,
    componentsFolder: COMPONENTS_FOLDER,
  })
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

  writeKit({
    plan,
    appFolder,
    destinationDirectory: join(appFolder, 'components', 'ui'),
    isReplacing: false,
  })

  return { problem: null, picksWithoutExample: plan.picksWithoutExample }
}

// Git, a Mac and an interrupted installation make these.
const FILES_OF_OTHER_TOOLS = [
  '.git',
  '.DS_Store',
  'node_modules',
  'package-lock.json',
  'pnpm-lock.yaml',
  'yarn.lock',
  '.yarn',
  'bun.lock',
  'bun.lockb',
]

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
        relative(sourceDirectory, sourceFile),
      )

      plannedFiles.set(destination, readFileSync(sourceFile))
    }
  }

  const topEntries = readdirSync(appFolder).filter(function counts(name) {
    return FILES_OF_OTHER_TOOLS.includes(name) == false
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

function writeKit({ plan, appFolder, destinationDirectory, isReplacing }) {
  const written = []
  const kept = []
  const keptData = []

  for (const { path, content, isJoined } of plan.files) {
    const destination = join(appFolder, ...path.split('/'))
    const copyState = readCopyState(destination, Buffer.from(content))

    if (copyState == 'same') {
      continue
    }

    // The connection to a server is the work of a person, so no option replaces
    // it.
    if (copyState == 'changed' && path.startsWith('kit/data/')) {
      keptData.push(destination)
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
    destinationDirectory,
    isReplacing,
  })

  return {
    written: [...written, ...components.written],
    kept: [...kept, ...components.kept],
    keptData,
  }
}
