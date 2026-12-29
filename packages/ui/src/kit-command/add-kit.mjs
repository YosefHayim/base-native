import { Buffer } from 'node:buffer'
import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  writeFileSync,
} from 'node:fs'
import { basename, dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import {
  copyEveryComponent,
  pickComponentFile,
  readCopyState,
} from '../component-files.mjs'
import { readKitCode } from './kit-code.mjs'
import { planKitFiles } from './kit-files.mjs'
import { listNewAppFiles } from './new-app-files.mjs'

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
  const plan = planKitFiles({ kit, routesFolder, isNewApp: false })
  const outcome = writeKit({ plan, appFolder, isReplacing })
  const neededPackages = ['react-native-svg']

  if (kit.settings.vibration == 'on') {
    neededPackages.push('expo-haptics')
  }

  return {
    ...outcome,
    problem: null,
    hasRoutes: routesFolder != null,
    picksWithoutExample: plan.picksWithoutExample,
    missingPackages: neededPackages.filter(function isMissing(name) {
      return packages[name] == null
    }),
  }
}

// Makes a new app with a kit in it. Its packages are not installed yet.
export function createAppWithKit({ code, appFolder, packageManager }) {
  const { kit, problem } = readKitForThisVersion(code)

  if (problem != null) {
    return { problem }
  }

  if (existsSync(appFolder) && readdirSync(appFolder).length > 0) {
    return {
      problem: [
        `The folder ${appFolder} already has files in it.`,
        'Choose another name, or go into that app and add the kit to it:',
        `npx touchmade add --kit ${code}`,
      ].join('\n'),
    }
  }

  const plan = planKitFiles({ kit, routesFolder: 'app', isNewApp: true })
  const newAppFiles = listNewAppFiles({
    appName: basename(resolve(appFolder)),
    code: code.trim().toLowerCase(),
    settings: kit.settings,
    packageManager,
  })

  writeKit({
    plan: { ...plan, files: [...newAppFiles, ...plan.files] },
    appFolder,
    isReplacing: false,
  })

  return { problem: null, picksWithoutExample: plan.picksWithoutExample }
}

// A choice keeps its place in every code, also when its component is gone.
function readKitForThisVersion(code) {
  const { kit, problem } = readKitCode(code)

  if (problem != null) {
    return { kit, problem }
  }

  const goneNames = kit.picks.filter(function isGone(name) {
    return pickComponentFile(name, sourceDirectory) == null
  })

  if (goneNames.length > 0) {
    const problemWithGoneNames = [
      `This version of Touchmade has no ${goneNames.join(', ')} any more.`,
      'Open your kit, change these picks and copy the new code:',
      `https://touchmade.dev/design?kit=${code}`,
    ].join('\n')

    return { kit: null, problem: problemWithGoneNames }
  }

  return { kit, problem: null }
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

function writeKit({ plan, appFolder, isReplacing }) {
  const components = copyEveryComponent({
    names: plan.componentNames,
    sourceDirectory,
    destinationDirectory: join(appFolder, 'components', 'ui'),
    isReplacing,
  })
  const written = [...components.written]
  const kept = [...components.kept]

  for (const { path, content } of plan.files) {
    const destination = join(appFolder, ...path.split('/'))
    const copyState = readCopyState(destination, Buffer.from(content))

    if (copyState == 'same') {
      continue
    }

    if (copyState == 'changed' && isReplacing == false) {
      kept.push(destination)
      continue
    }

    mkdirSync(dirname(destination), { recursive: true })
    writeFileSync(destination, content)
    written.push(destination)
  }

  return { written, kept }
}
