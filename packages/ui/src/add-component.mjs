#!/usr/bin/env node
import { spawnSync } from 'node:child_process'
import { existsSync, readFileSync, realpathSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import { copyEveryComponent, pickComponentFile } from './component-files.mjs'
import { addKitToApp, createAppWithKit } from './kit-command/add-kit.mjs'
import {
  findPlaceOutsideTheApp,
  findSameNames,
  listPlacesOfCopies,
  moveOldFiles,
} from './move-old-files.mjs'
import { RENAMED_COMPONENTS } from './renamed-components.mjs'

// Names below it only share a few letters by chance.
const LOWEST_LIKENESS_TO_SUGGEST = 0.45

const MOST_LINES_WORTH_A_LOOK = 10

const OPTIONS_TO_ADD = ['--replace', '--beside']
const OPTIONS_TO_CREATE = ['--no-install']

const DESIGN_PAGE = 'https://touchmade.dev/design'

function printUsage() {
  console.error('usage: touchmade add <name> <name> … [--replace] [--beside]')
  console.error('       touchmade add --kit <code> [--replace] [--beside]')
  console.error('       touchmade move')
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

function printFilesOfTheApp(filesOfTheApp) {
  if (filesOfTheApp.length == 0) {
    return
  }

  console.log('\nNot from Touchmade, so they stay, beside the new ones:')
  filesOfTheApp.forEach(printFile)
}

function stopAtOldCopies(sameCommand, oldCopies) {
  if (oldCopies.length == 0) {
    return
  }

  console.error(
    'Nothing was copied. These files of an older version are already there:',
  )
  oldCopies.forEach(function printOldCopy(filePath) {
    console.error(filePath)
  })
  console.error('\nSince version 4 the files lie in folders, such as buttons.')
  console.error('To move yours, with your changes: npx touchmade move')
  console.error('Then run this command again.')
  console.error('\nThey have nothing to do with Touchmade? To leave them there')
  console.error(`and add the new ones too: ${sameCommand} --beside`)
  process.exit(2)
}

function runMove() {
  const { problem, moved, movedForOnePlatform, corrected, broken, worthALook } =
    moveOldFiles({
      sourceDirectory: readSourceDirectory(),
      destinationDirectory: chooseDestinationDirectory(),
    })

  if (problem != null) {
    stopWithProblem(problem)
  }

  if (moved.length == 0 && corrected.length == 0) {
    console.log('No files of an older version lie directly in components/ui.')
    printBrokenLines(broken)
    printLinesWorthALook(worthALook)
    return
  }

  moved.forEach(printFile)

  if (movedForOnePlatform.length > 0) {
    console.log('\nYour own versions for one platform moved along:')
    movedForOnePlatform.forEach(printFile)
  }

  if (corrected.length > 0) {
    console.log('\nThe imports in these files lead to the new places:')
    corrected.forEach(printFile)
  }

  console.log(
    '\nYour changes are still in the files. To compare them with this',
  )
  console.log('version, add your components again: npx touchmade add <name>')

  printBrokenLines(broken)
  printLinesWorthALook(worthALook)

  console.log(
    '\nNow start your app and run its type check. They also find a path',
  )
  console.log(
    'that this command can not read, such as one put together in code.',
  )
}

function printBrokenLines(lines) {
  if (lines.length == 0) {
    return
  }

  process.exitCode = 1
  console.log(
    '\nThe files are moved, but your app is not ready yet. These lines',
  )
  console.log('lead to an old place. Correct them by hand:')
  lines.forEach(printLine)
}

function printLinesWorthALook(lines) {
  if (lines.length == 0) {
    return
  }

  const shownLines = lines.slice(0, MOST_LINES_WORTH_A_LOOK)
  const hiddenCount = lines.length - shownLines.length

  console.log('\nThese lines may be worth a look, if they mean a moved file:')
  shownLines.forEach(printLine)

  if (hiddenCount > 0) {
    console.log(`and ${hiddenCount} more`)
  }
}

function printLine({ file, line, text }) {
  console.log(`${file}:${line}  ${text}`)
}

function stopAtLinkOutOfTheApp() {
  const placeOutside = findPlaceOutsideTheApp(process.cwd())

  if (placeOutside != null) {
    stopWithProblem(
      [
        `components/ui is a link to ${placeOutside}, outside this app.`,
        'This command only changes the app it runs in. Run it in the app or',
        'package that this folder belongs to.',
      ].join('\n'),
    )
  }
}

// The copies an app has already get the new ones too, wherever they lie.
function chooseDestinationDirectory() {
  stopAtLinkOutOfTheApp()

  const placeHere = join(process.cwd(), 'components', 'ui')
  const places = listPlacesOfCopies(process.cwd())

  if (places.length > 1) {
    stopWithProblem(
      [
        'Your app has these components in several places:',
        ...places,
        'Run this in the folder that holds the components folder you mean.',
      ].join('\n'),
    )
  }

  return places[0] ?? placeHere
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

function stopAtUnknownOption(options, knownOptions) {
  const unknownOption = options.find(function isUnknown(option) {
    return knownOptions.includes(option) == false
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

  stopAtUnknownOption(options, OPTIONS_TO_ADD)

  const unknownNames = names.filter(function isUnknown(name) {
    return pickComponentFile(name, readSourceDirectory()) == null
  })

  if (unknownNames.length > 0) {
    unknownNames.forEach(printUnknownName)
    console.error('\nNothing was copied.')
    console.error('All names: https://touchmade.dev/components')
    process.exit(2)
  }

  const sameCommand = `npx touchmade add ${names.join(' ')}`

  const destinationDirectory = chooseDestinationDirectory()
  const { oldCopies, filesOfTheApp } = findSameNames({
    names,
    sourceDirectory: readSourceDirectory(),
    destinationDirectory,
  })

  if (options.includes('--beside') == false) {
    stopAtOldCopies(sameCommand, oldCopies)
  }

  const { written, kept } = copyEveryComponent({
    names,
    sourceDirectory: readSourceDirectory(),
    destinationDirectory,
    isReplacing: options.includes('--replace'),
  })

  written.forEach(printFile)
  printFilesOfTheApp(filesOfTheApp)
  printKept(sameCommand, kept)
}

function addKit({ code, names, options }) {
  if (code == null || names.length > 0) {
    stopWithUsage()
  }

  stopAtUnknownOption(options, OPTIONS_TO_ADD)

  const sameCommand = `npx touchmade add --kit ${code}`
  const added = addKitToApp({
    code,
    appFolder: process.cwd(),
    destinationDirectory: chooseDestinationDirectory(),
    isReplacing: options.includes('--replace'),
    isBeside: options.includes('--beside'),
  })

  if (added.problem != null) {
    stopWithProblem(added.problem)
  }

  stopAtOldCopies(sameCommand, added.oldCopies)

  added.written.forEach(printFile)
  printFilesOfTheApp(added.filesOfTheApp)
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

  stopAtUnknownOption(options, OPTIONS_TO_CREATE)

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
    } else if (command == 'move' && wordsAfterCommand.length == 0) {
      runMove()
    } else {
      stopWithUsage()
    }
  } catch (error) {
    console.error({ error })

    if (command == 'move') {
      console.error('Your files are all there. Run this again to finish it.')
    }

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
