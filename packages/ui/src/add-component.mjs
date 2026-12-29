#!/usr/bin/env node
import { spawnSync } from 'node:child_process'
import { existsSync, readFileSync, realpathSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import { copyEveryComponent, pickComponentFile } from './component-files.mjs'
import { addKitToApp, createAppWithKit } from './kit-command/add-kit.mjs'
import { RENAMED_COMPONENTS } from './renamed-components.mjs'

// Names below it only share a few letters by chance.
const LOWEST_LIKENESS_TO_SUGGEST = 0.45

const DESIGN_PAGE = 'https://touchmade.dev/design'

function printUsage() {
  console.error('usage: touchmade add <name> <name> … [--replace]')
  console.error('       touchmade add --kit <code> [--replace]')
  console.error('       touchmade create <folder> --kit <code> [--no-install]')
  console.error(`Pick a kit and copy its code: ${DESIGN_PAGE}`)
}

function readSourceDirectory() {
  return dirname(fileURLToPath(import.meta.url))
}

function listPublishedNames() {
  const packageFile = join(readSourceDirectory(), '..', 'package.json')
  const packageDetails = JSON.parse(readFileSync(packageFile, 'utf8'))

  return Object.keys(packageDetails.exports).map(function readName(path) {
    return path.replace('./', '')
  })
}

// "card" becomes "c", "a", "r", "d", "ca", "ar" and "rd". The single letters
// find "crad", the pairs keep names apart that only use the same letters.
function listLettersAndPairs(name) {
  const letters = [...name.toLowerCase()]
  const pairs = letters
    .map(function joinWithNextLetter(letter, position) {
      return `${letter}${letters[position + 1]}`
    })
    .slice(0, -1)

  return [...letters, ...pairs]
}

// About 1 for the same name, 0 for a name without one letter in common.
function measureLikeness(typedName, publishedName) {
  const typedParts = listLettersAndPairs(typedName)
  const publishedParts = listLettersAndPairs(publishedName)
  const sharedParts = typedParts.filter(function isShared(part) {
    return publishedParts.includes(part)
  })

  return (2 * sharedParts.length) / (typedParts.length + publishedParts.length)
}

function listClosestNames(typedName) {
  const alikeNames = listAlikeNames(typedName)

  const renamed = RENAMED_COMPONENTS.find(function isOldName({ oldName }) {
    return oldName == typedName
  })

  if (renamed == null) {
    return alikeNames.slice(0, 3)
  }

  const otherNames = alikeNames.filter(function isAnotherName(name) {
    return name != renamed.newName
  })

  return [renamed.newName, ...otherNames].slice(0, 3)
}

function listAlikeNames(typedName) {
  return listPublishedNames()
    .map(function addLikeness(name) {
      return { name, likeness: measureLikeness(typedName, name) }
    })
    .filter(function isAlike({ likeness }) {
      return likeness > LOWEST_LIKENESS_TO_SUGGEST
    })
    .sort(function putClosestFirst(first, second) {
      return second.likeness - first.likeness
    })
    .map(function readName({ name }) {
      return name
    })
}

function printUnknownName(name) {
  const closestNames = listClosestNames(name)

  console.error(`unknown component "${name}"`)

  if (closestNames.length > 0) {
    console.error(`Closest names: ${closestNames.join(', ')}`)
  }
}

function printFile(filePath) {
  console.log(filePath)
}

function printKept(sameCommand, kept) {
  if (kept.length == 0) {
    return
  }

  console.log(`\nKept ${countFiles(kept)} different from this version:`)
  kept.forEach(printFile)
  console.log('\nYou changed them, or they come from an older version.')
  console.log(`To take the new ones: ${sameCommand} --replace`)
}

function printKeptData(files) {
  if (files.length == 0) {
    return
  }

  console.log('\nYour own data stays as it is:')
  files.forEach(printFile)
}

function printKeptDesign({ keptDesign, designFile, sameCommand }) {
  if (keptDesign == 'untouched') {
    console.log('\nYour app keeps its colors, corners and other design.')
    console.log(`To take the ones of this kit: ${sameCommand} --replace`)
    console.log('That also replaces components you changed.')
  }

  if (keptDesign == 'edited') {
    console.log(`\nYou changed ${designFile}, so your app keeps its design.`)
    console.log('To take the one of this kit, delete that file, then run:')
    console.log(sameCommand)
  }
}

function printMissingLines(pickedFile, lines) {
  if (lines.length == 0) {
    return
  }

  console.log(`\nYou changed ${pickedFile}, so it stays as it is.`)
  console.log('To show the new picks, add these lines to it:')
  console.log(lines.join('\n'))
}

function countFiles(files) {
  if (files.length == 1) {
    return '1 file that is'
  }

  return `${files.length} files that are`
}

// The words of a command: { names, code, options }. The code is what follows
// --kit, null without --kit and undefined when nothing follows it.
function readWords(words) {
  const kitPosition = words.indexOf('--kit')
  let code = null
  let otherWords = words

  if (kitPosition != -1) {
    code = words[kitPosition + 1]
    otherWords = words.toSpliced(kitPosition, 2)
  }

  return {
    code,
    names: otherWords.filter(function isName(word) {
      return word != '' && word.startsWith('--') == false
    }),
    options: otherWords.filter(function isOption(word) {
      return word.startsWith('--')
    }),
  }
}

// People write --kit <code> and --kit=<code>.
function splitKitOption(word) {
  if (word.startsWith('--kit=')) {
    return ['--kit', word.replace('--kit=', '')]
  }

  return [word]
}

function stopAtUnknownOption(options, knownOption) {
  const unknownOption = options.find(function isUnknown(option) {
    return option != knownOption
  })

  if (unknownOption != null) {
    console.error(`unknown option "${unknownOption}", nothing was copied`)
    stopWithUsage()
  }
}

function stopWithUsage() {
  printUsage()
  process.exit(2)
}

function stopWithProblem(problem) {
  console.error(problem)
  console.error('\nNothing was written.')
  process.exit(2)
}

function addComponents({ names, options }) {
  if (names.length == 0) {
    stopWithUsage()
  }

  stopAtUnknownOption(options, '--replace')

  const unknownNames = names.filter(function isUnknown(name) {
    return pickComponentFile(name, readSourceDirectory()) == null
  })

  if (unknownNames.length > 0) {
    unknownNames.forEach(printUnknownName)
    console.error('\nNothing was copied.')
    console.error('All names: https://touchmade.dev/components')
    process.exit(2)
  }

  const { written, kept } = copyEveryComponent({
    names,
    sourceDirectory: readSourceDirectory(),
    destinationDirectory: join(process.cwd(), 'components', 'ui'),
    isReplacing: options.includes('--replace'),
  })

  written.forEach(printFile)
  printKept(`npx touchmade add ${names.join(' ')}`, kept)
}

function addKit({ code, names, options }) {
  if (code == null || names.length > 0) {
    stopWithUsage()
  }

  stopAtUnknownOption(options, '--replace')

  const added = addKitToApp({
    code,
    appFolder: process.cwd(),
    isReplacing: options.includes('--replace'),
  })

  if (added.problem != null) {
    stopWithProblem(added.problem)
  }

  added.written.forEach(printFile)
  const sameCommand = `npx touchmade add --kit ${code}`

  printKept(sameCommand, added.kept)
  printKeptData(added.keptData)
  printKeptDesign({ ...added, sameCommand })
  printMissingLines(added.pickedFile, added.missingLines)
  printPicksWithoutExample(added.picksWithoutExample)

  if (added.needsInstall) {
    console.log('\nThe packages of your app are not installed yet. Run:')
    console.log(`${readPackageManager()} install`)
  }

  if (added.missingPackages.length > 0) {
    const packageNames = added.missingPackages.join(' ')

    console.log(`\nYour app still needs: npx expo install ${packageNames}`)
  }

  if (added.isKitTheApp) {
    console.log('\nOpen your app to see it.')
    return
  }

  if (added.hasRoutes) {
    console.log('\nOpen /kit in your app to see it.')
    return
  }

  console.log('\nShow it anywhere in your app, such as in App.tsx:')
  console.log("import { MyKit } from './kit/my-kit'")
}

function createApp({ code, names, options }) {
  const [folderName, ...moreNames] = names

  if (code == null || folderName == null) {
    stopWithUsage()
  }

  if (moreNames.length > 0) {
    console.error(`A name with spaces needs quotes: "${names.join(' ')}"`)
    stopWithUsage()
  }

  stopAtUnknownOption(options, '--no-install')

  const packageManager = readPackageManager()
  const appFolder = resolve(folderName)
  const created = createAppWithKit({ code, appFolder, packageManager })

  if (created.problem != null) {
    stopWithProblem(created.problem)
  }

  console.log(`Your app is in ${appFolder}`)
  printPicksWithoutExample(created.picksWithoutExample)

  if (options.includes('--no-install')) {
    printWayToStart(folderName, `${packageManager} install`)
    return
  }

  console.log(`\nInstalling its packages with ${packageManager}.`)

  const installation = spawnSync(packageManager, ['install'], {
    cwd: appFolder,
    env: readEnvironmentWithoutNpx(),
    stdio: 'inherit',
    // Windows starts npm and the others through a file of its shell.
    shell: process.platform == 'win32',
  })

  if (installation.status == 0) {
    printWayToStart(folderName, null)
    return
  }

  console.error(`\n${packageManager} could not install the packages.`)
  console.error('Your files are there. Check your internet, and try again.')
  printWayToStart(folderName, `${packageManager} install`)
  process.exit(1)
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

function printWayToStart(folderName, installCommand) {
  console.log('\nStart it:')
  console.log(`cd "${folderName}"`)

  if (installCommand != null) {
    console.log(installCommand)
  }

  console.log('npx expo start')
}

function printPicksWithoutExample(names) {
  if (names.length > 0) {
    console.log(`\nIn components/ui, without an example: ${names.join(', ')}`)
  }
}

// npm, pnpm, yarn and bun tell a command which of them started it.
function readPackageManager() {
  const startedBy = process.env.npm_config_user_agent ?? ''
  const packageManager = ['pnpm', 'yarn', 'bun'].find(function isUsed(name) {
    return startedBy.startsWith(name)
  })

  return packageManager ?? 'npm'
}

function runCli() {
  const [command, ...wordsAfterCommand] = process.argv
    .slice(2)
    .flatMap(splitKitOption)
  const words = readWords(wordsAfterCommand)

  try {
    if (command == 'add' && wordsAfterCommand.includes('--kit')) {
      addKit(words)
    } else if (command == 'add') {
      addComponents(words)
    } else if (command == 'create') {
      createApp(words)
    } else {
      stopWithUsage()
    }
  } catch (error) {
    console.error({ error })
    process.exit(1)
  }
}

function isCli() {
  const entry = process.argv[1]
  const isMissing = entry == null

  if (isMissing || existsSync(entry) == false) {
    return false
  }

  return realpathSync(entry) == realpathSync(fileURLToPath(import.meta.url))
}

const isDirectRun = isCli()

if (isDirectRun) {
  runCli()
}
