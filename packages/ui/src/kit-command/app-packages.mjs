// The npm packages of an app: which it has, and how to add one.
import { spawnSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { dirname, join } from 'node:path'

import { listFoldersUpwards, readJson } from '../app-files.mjs'

// Null when the folder has no readable package.json.
export function readPackagesOfApp(appFolder) {
  const details = readJson(join(appFolder, 'package.json'))

  if (details == null) {
    return null
  }

  return { ...details.devDependencies, ...details.dependencies }
}

// An app in a bigger repository can have its packages in a folder above it.
export function hasInstalledPackages(appFolder) {
  if (existsSync(join(appFolder, 'node_modules'))) {
    return true
  }

  const folderAbove = dirname(appFolder)

  return folderAbove != appFolder && hasInstalledPackages(folderAbove)
}

// A new component can need a part that an older package doesn't have yet.
export function hasOlderPackage({ appFolder, name, version }) {
  const installedFile = listFoldersUpwards(appFolder)
    .map(function addPath(folder) {
      return join(folder, 'node_modules', name, 'package.json')
    })
    .find(existsSync)

  if (installedFile == null) {
    return false
  }

  const installed = readJson(installedFile)

  // Numbers are compared as numbers, so 5.10.0 comes after 5.9.0.
  return installed.version.localeCompare(version, 'en', { numeric: true }) == -1
}

// npm, pnpm, yarn and bun tell a command which of them started it.
export function readPackageManager() {
  const startedBy = process.env.npm_config_user_agent ?? ''
  const packageManager = ['pnpm', 'yarn', 'bun'].find(function isUsed(name) {
    return startedBy.startsWith(name)
  })

  return packageManager ?? 'npm'
}

// Expo picks the version of a package that fits the app, and uses the package
// manager of the app.
export function writeInstallCommand(packages, packageNames) {
  if (packages?.expo == null) {
    return [readPackageManager(), 'add', ...packageNames]
  }

  return ['npx', 'expo', 'install', ...packageNames]
}

// npx hands settings on that npm refuses inside an app, so the Expo of the app is
// started without it.
export function installPackages({ packages, packageNames, appRoot }) {
  const [program, ...words] = writeInstallCommand(packages, packageNames)
  const expoFile = listFoldersUpwards(appRoot)
    .map(function addPath(folder) {
      return join(folder, 'node_modules', '.bin', 'expo')
    })
    .find(existsSync)

  if (program == 'npx' && expoFile != null) {
    return runInAppFolder([expoFile, 'install', ...packageNames], appRoot)
  }

  return runInAppFolder([program, ...words], appRoot)
}

// Gives whether it worked.
export function runInAppFolder([program, ...words], appFolder) {
  const outcome = spawnSync(program, words, {
    cwd: appFolder,
    env: readEnvironmentWithoutNpx(),
    stdio: 'inherit',
    // Windows starts npm and the others through a file of its shell.
    shell: process.platform == 'win32',
  })

  return outcome.status == 0
}

// npx hands its own settings on, and npm refuses some of them in an app. The
// installation reads the settings of this computer by itself.
function readEnvironmentWithoutNpx() {
  const otherVariables = Object.entries(process.env).filter(
    function isNoSetting([name]) {
      return name.toLowerCase().startsWith('npm_config_') == false
    },
  )

  return Object.fromEntries(otherVariables)
}
