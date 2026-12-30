#!/usr/bin/env node
import {
  existsSync,
  mkdirSync,
  readFileSync,
  realpathSync,
  writeFileSync,
} from 'node:fs'
import { dirname, join, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { styleText } from 'node:util'

import { findAppRoot } from './app-files.mjs'
import {
  copyComponents,
  hasEveryPart,
  listDestinations,
  listNeededPackages,
  listPublishedNames,
  planComponentCopies,
  planOneFileEach,
} from './component-copies.mjs'
import { pickComponentFile } from './component-files.mjs'
import { addKitToApp, createAppWithKit } from './kit-command/add-kit.mjs'
import {
  hasInstalledPackages,
  hasOlderPackage,
  installPackages,
  readPackageManager,
  readPackagesOfApp,
  runInAppFolder,
  writeInstallCommand,
} from './kit-command/app-packages.mjs'
import { printReport, reportOnApp } from './kit-command/app-report.mjs'
import {
  OPTIONS_OF_COMMANDS,
  readCommandOptions,
} from './kit-command/command-options.mjs'
import {
  readComponentList,
  searchComponents,
} from './kit-command/component-list.mjs'
import {
  findComponentsPlace,
  findSettingsFile,
  findWriteProblem,
  pickPlaceForNewApp,
  writeSettingsFile,
} from './kit-command/components-place.mjs'
import {
  printCode,
  printDifferences,
  printPlan,
} from './kit-command/print-copies.mjs'
import {
  findSameNames,
  listPlacesOfCopies,
  moveOldFiles,
} from './move-old-files.mjs'
import { RENAMED_COMPONENTS } from './renamed-components.mjs'

// Names below it only share a few letters by chance.
const LOWEST_LIKENESS_TO_SUGGEST = 0.45

const MOST_LINES_WORTH_A_LOOK = 10

const MOST_SEARCH_RESULTS = 100

const USAGE = `usage: touchmade <command>

  init                    save where your components go, and start your design
      [--path <folder>] [--force] [--no-install]
  add <name> <name> …     copy components into your app, one file for each
      [--overwrite]       take the new files, also where you changed yours
      [--diff [file]]     show what is different, write nothing
      [--dry-run]         show which files would come, write nothing
      [--view [file]]     show the code, write nothing
      [--path <folder>] [--all] [--beside] [--no-install]
  add --kit <code>        copy a kit from https://touchmade.dev/design
      [--overwrite] [--path <folder>] [--beside]
  create <folder> --kit <code> [--no-install]
                          make a new app with a kit in it
  search <words>          find a component  [--limit] [--offset] [--json]
  view <name>             show the code of a component
  docs <name>             show the page of a component  [--json]
  info                    show what your app has  [--json]
  move                    put the files of version 3 into their folders

Every command also takes --cwd <folder> and --silent.`

function printUsage() {
  console.error(USAGE)
}

function readSourceDirectory() {
  return dirname(fileURLToPath(import.meta.url))
}

function readPackageDetails() {
  const packageFile = join(readSourceDirectory(), '..', 'package.json')

  return JSON.parse(readFileSync(packageFile, 'utf8'))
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
  console.log('version: npx touchmade add <name> --diff')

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

// The copies an app has already get the new ones too, wherever they lie.
function chooseDestinationDirectory(typedPath) {
  const { place, problem } = findComponentsPlace({
    folder: process.cwd(),
    typedPath,
  })

  if (problem != null) {
    stopWithProblem(problem)
  }

  return place
}

function printKept(sameCommand, kept) {
  if (kept.length == 0) {
    return
  }

  console.log(`\nKept ${countFiles(kept)} different from this version:`)
  kept.forEach(printFile)
  console.log('\nYou changed them, or they come from an older version.')
  console.log(`To take the new ones: ${sameCommand} --overwrite`)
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
    console.log(`To take the ones of this kit: ${sameCommand} --overwrite`)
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

function stopWithUsage() {
  printUsage()
  process.exit(2)
}

function stopWithProblem(problem) {
  console.error(problem)
  console.error('\nNothing was written.')
  process.exit(2)
}

// Before the first file is written, so an app never gets half of a component.
function stopAtWriteProblem(copyRequest) {
  const destinations = listDestinations(copyRequest)
  const problem = findWriteProblem(process.cwd(), destinations)

  if (problem != null) {
    stopWithProblem(problem)
  }
}

function stopAtUnknownNames(names) {
  const unknownNames = names.filter(function isUnknown(name) {
    return pickComponentFile(name, readSourceDirectory()) == null
  })

  if (unknownNames.length > 0) {
    unknownNames.forEach(printUnknownName)
    console.error('\nNothing was copied.')
    console.error('All names: https://touchmade.dev/components')
    process.exit(2)
  }
}

// --diff and --view take a file too, such as buttons/button.tsx.
function isFilePath(word) {
  return word.endsWith('.ts') || word.endsWith('.tsx')
}

function pickNamedCopies(copies, filePaths) {
  if (filePaths.length == 0) {
    return copies
  }

  const namedCopies = copies.filter(function isNamed({ path }) {
    const pathWithSlashes = path.split(sep).join('/')

    return filePaths.some(function endsWithPath(filePath) {
      return `/${pathWithSlashes}`.endsWith(`/${filePath}`)
    })
  })

  if (namedCopies.length == 0) {
    stopWithProblem(
      `These components bring no file called ${filePaths.join(', ')}.`,
    )
  }

  return namedCopies
}

function listNamesToAdd({ words, options }) {
  if (options.all) {
    return readComponentList().map(function readName({ name }) {
      return name
    })
  }

  return words.filter(function isName(word) {
    return isFilePath(word) == false
  })
}

function writeSameCommand({ words, options }) {
  const parts = ['npx touchmade add', ...words]

  if (options.all) {
    parts.push('--all')
  }

  if (options.kit != null) {
    parts.push(`--kit ${options.kit}`)
  }

  if (options.path != null) {
    parts.push(`--path "${options.path}"`)
  }

  if (options.cwd != null) {
    parts.push(`--cwd "${options.cwd}"`)
  }

  if (options.beside) {
    parts.push('--beside')
  }

  return parts.join(' ')
}

// With touchmade.json, a kit goes to the start of the app, from any folder of it.
function chooseAppFolder() {
  if (findSettingsFile(process.cwd()) == null) {
    return process.cwd()
  }

  return findAppRoot(process.cwd())
}

function addComponents({ names: words, options }) {
  const names = listNamesToAdd({ words, options })
  const filePaths = words.filter(isFilePath)
  const isOnlyLooking = options.diff || options.view || options['dry-run']

  if (names.length == 0 || (filePaths.length > 0 && isOnlyLooking != true)) {
    stopWithUsage()
  }

  stopAtUnknownNames(names)

  const sameCommand = writeSameCommand({ words, options })
  const isReplacing = options.overwrite == true || options.replace == true
  const destinationDirectory = chooseDestinationDirectory(options.path)
  const copyRequest = {
    names,
    sourceDirectory: readSourceDirectory(),
    destinationDirectory,
  }

  const { oldCopies, filesOfTheApp } = findSameNames(copyRequest)

  if (options.beside != true) {
    stopAtOldCopies(sameCommand, oldCopies)
  }

  stopAtWriteProblem(copyRequest)

  if (isOnlyLooking) {
    const copies = planComponentCopies(copyRequest)
    const namedCopies = pickNamedCopies(copies, filePaths)

    if (options.diff) {
      printDifferences(namedCopies)
    } else if (options.view) {
      printCode(namedCopies)
    } else {
      printPlan({ copies: namedCopies, isReplacing })
    }

    return
  }

  const { written, kept, connected } = copyComponents({
    ...copyRequest,
    isReplacing,
  })
  const bringsOneFileEach = hasEveryPart(destinationDirectory) == false

  written.forEach(printFile)

  // Only these names come along when every component is one file.
  if (bringsOneFileEach == false) {
    printFilesOfTheApp(filesOfTheApp)
  }

  printConnected(connected)
  printKept(sameCommand, kept)

  if (kept.length > 0) {
    console.log(`To see what is different: ${sameCommand} --diff`)
  }

  addPackages({
    neededPackages: listNeededPackages(copyRequest),
    skipsInstall: options['no-install'],
  })
}

function printConnected(files) {
  if (files.length == 0) {
    return
  }

  console.log('\nThese now use your own copy, not the one of the package:')
  files.forEach(printFile)
}

// An app without them can't start, so they come along, as with shadcn.
function addPackages({ neededPackages, skipsInstall }) {
  const appRoot = findAppRoot(process.cwd())
  const packages = readPackagesOfApp(appRoot)
  const { name: kitName, version } = readPackageDetails()
  const missingPackages = neededPackages.filter(function isMissing(name) {
    return packages?.[name] == null
  })

  const isKitThere =
    neededPackages.includes(kitName) &&
    missingPackages.includes(kitName) == false

  if (
    isKitThere &&
    hasOlderPackage({ appFolder: appRoot, name: kitName, version })
  ) {
    missingPackages.push(`${kitName}@${version}`)
  }

  if (missingPackages.length == 0) {
    return
  }

  const command = writeInstallCommand(packages, missingPackages)

  if (skipsInstall || hasInstalledPackages(appRoot) == false) {
    console.log(`\nYour app still needs: ${command.join(' ')}`)
    return
  }

  console.log(`\nInstalling ${missingPackages.join(' and ')}.`)

  const isInstalled = installPackages({
    packages,
    packageNames: missingPackages,
    appRoot,
  })

  if (isInstalled == false) {
    console.error('\nThat did not work. Your files are there. Try again with:')
    console.error(command.join(' '))
    process.exitCode = 1
  }
}

function printComponentCode(names) {
  if (names.length == 0) {
    stopWithUsage()
  }

  stopAtUnknownNames(names)

  const copies = planOneFileEach({
    names,
    sourceDirectory: readSourceDirectory(),
    destinationDirectory: chooseDestinationDirectory(),
  })

  printCode(copies)
}

function readWholeNumber(typedNumber, usualNumber) {
  if (typedNumber == null) {
    return usualNumber
  }

  const wholeNumber = Number(typedNumber)

  if (Number.isInteger(wholeNumber) == false || wholeNumber < 0) {
    stopWithProblem(`"${typedNumber}" is no whole number.`)
  }

  return wholeNumber
}

function printSearch({ names, options }) {
  const query = [...names, options.query ?? ''].join(' ')
  const found = searchComponents(query)
  const offset = readWholeNumber(options.offset, 0)
  const limit = readWholeNumber(options.limit, MOST_SEARCH_RESULTS)
  const shown = found.slice(offset, offset + limit)

  if (options.json) {
    console.log(JSON.stringify({ total: found.length, components: shown }))
    return
  }

  if (found.length == 0) {
    console.log(`No component has "${query.trim()}" in its name or text.`)
    console.log('All of them: https://touchmade.dev/components')
    return
  }

  shown.forEach(function printComponent({ name, description }) {
    console.log(`${styleText('bold', name)}  ${description}`)
  })

  if (shown.length < found.length) {
    console.log(`\n${shown.length} of ${found.length}.`)
  }
}

function printPages({ names, options }) {
  if (names.length == 0) {
    stopWithUsage()
  }

  stopAtUnknownNames(names)

  const components = readComponentList().filter(function isNamed({ name }) {
    return names.includes(name)
  })

  if (options.json) {
    console.log(JSON.stringify(components))
    return
  }

  for (const { name, description, page } of components) {
    console.log(`${styleText('bold', name)}  ${description}`)
    console.log(page)
    console.log(`As plain text, for an assistant: ${page}.md\n`)
  }

  const namesWithoutPage = names.filter(function hasNoPage(name) {
    return (
      components.some(function isThisOne(component) {
        return component.name == name
      }) == false
    )
  })

  if (namesWithoutPage.length > 0) {
    console.log(`Without a page of its own: ${namesWithoutPage.join(', ')}`)
    console.log(`To read the code: npx touchmade view ${namesWithoutPage[0]}`)
  }
}

function printInfo(options) {
  const report = reportOnApp({
    folder: process.cwd(),
    place: chooseDestinationDirectory(),
    sourceDirectory: readSourceDirectory(),
    kitVersion: readPackageDetails().version,
  })

  if (options.json) {
    console.log(JSON.stringify(report, null, 2))
    return
  }

  printReport(report)
}

// Saves where the components go, and brings the design they all share.
function initApp({ names, options }) {
  if (names.length > 0) {
    stopWithUsage()
  }

  const appRoot = findAppRoot(process.cwd())

  if (existsSync(join(appRoot, 'package.json')) == false) {
    stopWithProblem(
      'There is no app here: no package.json in this folder or above it.',
    )
  }

  const earlierSettings = findSettingsFile(process.cwd())

  if (earlierSettings != null && options.force != true) {
    stopWithProblem(
      [
        `${earlierSettings} is already there.`,
        'To write it again: npx touchmade init --force',
      ].join('\n'),
    )
  }

  const place = choosePlaceToSave({ appRoot, typedPath: options.path })
  const copyRequest = {
    names: ['design-provider'],
    sourceDirectory: readSourceDirectory(),
    destinationDirectory: place,
  }
  const { oldCopies } = findSameNames(copyRequest)

  stopAtOldCopies('npx touchmade init', oldCopies)
  stopAtWriteProblem(copyRequest)

  printFile(writeSettingsFile({ appRoot, place }))

  if (hasEveryPart(place)) {
    const { written } = copyComponents({ ...copyRequest, isReplacing: false })

    written.forEach(printFile)
  } else {
    startDesign(place)
    addPackages({
      neededPackages: ['touchmade'],
      skipsInstall: options['no-install'],
    })
  }

  console.log(`\nYour components go to ${place}`)
  console.log('Add your first one: npx touchmade add button')
}

// The one file in which an app chooses its colors, corners and font.
function startDesign(place) {
  const designFile = join(place, 'app-design.tsx')

  if (existsSync(designFile)) {
    return
  }

  mkdirSync(place, { recursive: true })
  writeFileSync(designFile, FIRST_DESIGN)
  printFile(designFile)
  console.log('\nPut <AppDesign> around your app, to give it your design.')
}

const FIRST_DESIGN = `import type { ReactNode } from 'react'
import { createDesign } from 'touchmade/design'
import { DesignProvider } from 'touchmade/design-provider'

// Your design. Every component inside AppDesign follows it.
// To see it change while you choose: https://touchmade.dev/design
const design = createDesign({
  // brand: '#2f6b4f',
  corners: 'soft',
  density: 'regular',
  shadows: 'soft',
})

export function AppDesign({ children }: { children: ReactNode }) {
  return <DesignProvider design={design}>{children}</DesignProvider>
}
`

function choosePlaceToSave({ appRoot, typedPath }) {
  if (typedPath != null) {
    return chooseDestinationDirectory(typedPath)
  }

  // The components are already in the folder that was saved before.
  if (findSettingsFile(process.cwd()) != null) {
    const savedPlace = findComponentsPlace({ folder: process.cwd() })

    if (savedPlace.problem == null) {
      return savedPlace.place
    }
  }

  const places = listPlacesOfCopies(appRoot)

  if (places.length > 1) {
    return chooseDestinationDirectory()
  }

  return places[0] ?? pickPlaceForNewApp(appRoot)
}

function addKit({ names, options }) {
  const isOnlyLooking = options.diff || options.view || options['dry-run']

  if (names.length > 0 || options.all || isOnlyLooking) {
    stopWithUsage()
  }

  const code = options.kit
  const sameCommand = writeSameCommand({ words: [], options })
  const added = addKitToApp({
    code,
    appFolder: chooseAppFolder(),
    destinationDirectory: chooseDestinationDirectory(options.path),
    isReplacing: options.overwrite == true || options.replace == true,
    isBeside: options.beside == true,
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

function createApp({ names, options }) {
  const [folderName, ...moreNames] = names

  if (options.kit == null || folderName == null) {
    stopWithUsage()
  }

  if (moreNames.length > 0) {
    console.error(`A name with spaces needs quotes: "${names.join(' ')}"`)
    stopWithUsage()
  }

  const packageManager = readPackageManager()
  const appFolder = resolve(folderName)
  const created = createAppWithKit({
    code: options.kit,
    appFolder,
    packageManager,
  })

  if (created.problem != null) {
    stopWithProblem(created.problem)
  }

  console.log(`Your app is in ${appFolder}`)
  printPicksWithoutExample(created.picksWithoutExample)

  if (options['no-install']) {
    printWayToStart(folderName, `${packageManager} install`)
    return
  }

  console.log(`\nInstalling its packages with ${packageManager}.`)

  if (runInAppFolder([packageManager, 'install'], appFolder)) {
    printWayToStart(folderName, null)
    return
  }

  console.error(`\n${packageManager} could not install the packages.`)
  console.error('Your files are there. Check your internet, and try again.')
  printWayToStart(folderName, `${packageManager} install`)
  process.exit(1)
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

function goToFolder(folder) {
  if (existsSync(folder) == false) {
    stopWithProblem(`There is no folder ${resolve(folder)}.`)
  }

  process.chdir(folder)
}

function runCommand(command, words) {
  const { names, options, problem } = readCommandOptions(command, words)

  if (problem != null) {
    console.error(`${problem}, nothing was written\n`)
    stopWithUsage()
  }

  if (options.cwd != null) {
    goToFolder(options.cwd)
  }

  if (options.silent) {
    console.log = function staySilent() {}
  }

  if (command == 'init') {
    initApp({ names, options })
  } else if (command == 'add' && options.kit != null) {
    addKit({ names, options })
  } else if (command == 'add') {
    addComponents({ names, options })
  } else if (command == 'create') {
    createApp({ names, options })
  } else if (command == 'search') {
    printSearch({ names, options })
  } else if (command == 'view') {
    printComponentCode(names)
  } else if (command == 'docs') {
    printPages({ names, options })
  } else if (command == 'info' && names.length == 0) {
    printInfo(options)
  } else if (command == 'move' && names.length == 0) {
    runMove()
  } else {
    stopWithUsage()
  }
}

function readCommandName(typedCommand) {
  if (typedCommand == 'list') {
    return 'search'
  }

  return typedCommand
}

function runCli() {
  const [typedCommand, ...words] = process.argv.slice(2)
  const command = readCommandName(typedCommand)

  if (typedCommand == '--version' || typedCommand == '-v') {
    console.log(readPackageDetails().version)
    return
  }

  if (process.argv.includes('--help') || process.argv.includes('-h')) {
    console.log(USAGE)
    return
  }

  if (Object.hasOwn(OPTIONS_OF_COMMANDS, command) == false) {
    stopWithUsage()
  }

  try {
    runCommand(command, words)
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
