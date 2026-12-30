// Type-checks the controls as a new Expo app does:
// - Every control as if it were the only one the app has added, with the files
//   the command copies for it and nothing else of the kit. That finds a type
//   that a control only gets from the files of another one.
// - All controls together in an app with Expo Router. It brings the web types of
//   Expo along, which add props and styles to React Native. That finds a control
//   that clashes with them.
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { availableParallelism } from 'node:os'
import { basename, dirname, join, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parentPort, Worker, workerData } from 'node:worker_threads'

import { listComponentFiles } from './src/component-files.mjs'

const kitFolder = dirname(fileURLToPath(import.meta.url))
const require = createRequire(import.meta.url)

export function listControlNames() {
  const kitText = readFileSync(join(kitFolder, 'package.json'), 'utf8')
  const kitPackage = JSON.parse(kitText)

  return Object.keys(kitPackage.exports)
    .map(function dropFolder(path) {
      return path.replace('./', '')
    })
    .filter(function isNoPart(name) {
      return name.startsWith('parts/') == false
    })
}

// copiesFolder holds the files of the kit, and configFile is the tsconfig that a
// new Expo app extends.
export async function findTypeMistakes({ copiesFolder, configFile, names }) {
  const appWithEveryControl = {
    title: 'all together, with the web types of Expo',
    controls: names,
    hasWebTypes: true,
  }
  const appsWithOneControl = names.map(function describeApp(name) {
    return { title: `${name} alone`, controls: [name], hasWebTypes: false }
  })
  const apps = [appWithEveryControl, ...appsWithOneControl]

  const workerCount = availableParallelism()
  const shares = Array.from(
    { length: workerCount },
    function pickShare(_, turn) {
      return apps.filter(function isInShare(_app, position) {
        return position % workerCount == turn
      })
    },
  )

  const mistakesPerShare = await Promise.all(
    shares.map(function checkShare(appsOfShare) {
      return runWorker({ copiesFolder, configFile, apps: appsOfShare })
    }),
  )

  return mistakesPerShare.flat()
}

function runWorker(share) {
  return new Promise(function startWorker(resolve, reject) {
    const worker = new Worker(fileURLToPath(import.meta.url), {
      workerData: share,
    })

    worker.once('message', resolve)
    worker.once('error', reject)
  })
}

function checkApps({ copiesFolder, configFile, apps }) {
  const ts = require('typescript')
  const newAppConfig = {
    extends: configFile,
    compilerOptions: { strict: true, noEmit: true },
    files: [],
  }
  const { options } = ts.parseJsonConfigFileContent(
    newAppConfig,
    ts.sys,
    copiesFolder,
  )
  const webTypesFile = join(dirname(configFile), 'types', 'index.d.ts')

  const host = ts.createCompilerHost(options)
  const readSourceFile = host.getSourceFile
  const readFiles = new Map()

  host.getSourceFile = function readOnce(fileName, ...settings) {
    if (readFiles.has(fileName) == false) {
      readFiles.set(fileName, readSourceFile(fileName, ...settings))
    }

    return readFiles.get(fileName)
  }

  return apps.flatMap(function checkApp({ title, controls, hasWebTypes }) {
    const filesPerControl = controls.flatMap(function listFiles(name) {
      return listComponentFiles(copiesFolder, name)
    })
    const copiedFiles = [...new Set(filesPerControl)]
    const filesOfApp = [...copiedFiles]

    // First, so that a clash is reported in the file of the kit.
    if (hasWebTypes) {
      filesOfApp.unshift(webTypesFile)
    }

    const program = ts.createProgram(filesOfApp, options, host)

    const typeMistakes = copiedFiles.flatMap(function readMistakes(filePath) {
      const sourceFile = program.getSourceFile(filePath)

      return [
        ...program.getSyntacticDiagnostics(sourceFile),
        ...program.getSemanticDiagnostics(sourceFile),
      ].map(function writeMistake({ messageText }) {
        const message = ts.flattenDiagnosticMessageText(messageText, ' ')

        return `${title}: ${basename(filePath)}: ${message}`
      })
    })

    const forgottenFiles = program
      .getSourceFiles()
      .filter(function isForgotten({ fileName }) {
        return (
          fileName.startsWith(join(copiesFolder, sep)) &&
          copiedFiles.includes(fileName) == false
        )
      })
      .map(function writeForgotten({ fileName }) {
        return `${title}: ${basename(fileName)}: is needed, but not copied`
      })

    return [...typeMistakes, ...forgottenFiles]
  })
}

// Vitest runs its tests in workers too, so being in a worker is not enough.
if (workerData?.copiesFolder != null) {
  parentPort.postMessage(checkApps(workerData))
}
