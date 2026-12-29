import { execFileSync, spawnSync } from 'node:child_process'
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { basename, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, test } from 'vitest'

import packageDetails from '../package.json'
import {
  copyComponentFiles,
  listComponentFiles,
  pickComponentFile,
} from './component-files.mjs'

const sourceDirectory = fileURLToPath(new URL('.', import.meta.url))

function rejectsAPath() {
  const picked = pickComponentFile('../design', sourceDirectory)

  expect(picked).toBeNull()
}

function rejectsAnUnknownName() {
  const picked = pickComponentFile('not-a-real-control', sourceDirectory)

  expect(picked).toBeNull()
}

function findsTheButtonFile() {
  const picked = pickComponentFile('button', sourceDirectory)

  expect(picked).toContain('button.tsx')
}

function listsTheButtonAndItsLocalImports() {
  const files = listComponentFiles(sourceDirectory, 'button')
  const isMissing = files == null

  expect(isMissing).toBe(false)

  if (isMissing) {
    return
  }

  function pickName(filePath) {
    const parts = filePath.split('/')

    return parts.at(-1)
  }

  const names = files.map(pickName)

  expect(names).toContain('button.tsx')
  expect(names).toContain('design.ts')
  expect(names).toContain('entrance.tsx')
}

function listsTheWebVersionOfAFile() {
  const files = listComponentFiles(sourceDirectory, 'thumb-menu')

  expect(files).toContain(join(sourceDirectory, 'thumb-menu-page.ts'))
  expect(files).toContain(join(sourceDirectory, 'thumb-menu-page.web.ts'))
}

function copiesTheButtonIntoTheDestination() {
  const destinationDirectory = mkdtempSync(join(tmpdir(), 'touchmade-add-'))

  try {
    const written = copyComponentFiles({
      sourceDirectory,
      name: 'button',
      destinationDirectory,
    })
    const isMissing = written == null

    expect(isMissing).toBe(false)

    const buttonCopy = readFileSync(
      join(destinationDirectory, 'button.tsx'),
      'utf8',
    )

    expect(buttonCopy).toContain('export function Button')
  } finally {
    rmSync(destinationDirectory, { recursive: true })
  }
}

describe('pickComponentFile', function describePickComponentFile() {
  test('rejects a path', rejectsAPath)
  test('rejects an unknown name', rejectsAnUnknownName)
  test('finds the button file', findsTheButtonFile)
})

const scenesWithTheirOwnFile = Object.keys(packageDetails.exports)
  .map(function readControlName(publishedPath) {
    return basename(publishedPath)
  })
  .filter(function isScene(controlName) {
    return controlName.startsWith('illustration-')
  })

function listCopiedScenes(controlName) {
  const files = listComponentFiles(sourceDirectory, controlName)

  return scenesWithTheirOwnFile.filter(function isCopied(sceneName) {
    return files.includes(join(sourceDirectory, `${sceneName}.tsx`))
  })
}

function bringsNoOtherScene() {
  expect(scenesWithTheirOwnFile).toHaveLength(28)

  for (const sceneName of scenesWithTheirOwnFile) {
    const files = listComponentFiles(sourceDirectory, sceneName)

    expect(listCopiedScenes(sceneName)).toEqual([sceneName])
    expect(files).not.toContain(join(sourceDirectory, 'illustration.tsx'))
  }
}

function bringsOnlyTheTwelve() {
  const files = listComponentFiles(sourceDirectory, 'illustration')

  expect(files).toContain(join(sourceDirectory, 'illustration-box.tsx'))
  expect(listCopiedScenes('illustration')).toEqual([])
}

function listFilesThatPlayScenes(controlName) {
  return listComponentFiles(sourceDirectory, controlName)
    .map(function readFileName(filePath) {
      return basename(filePath)
    })
    .filter(function isPartOfScenes(fileName) {
      return fileName.startsWith('theme-scene') || fileName.includes('-scene.')
    })
}

function bringsOnlyTheThemeSceneYouPick() {
  const themeScenes = Object.keys(packageDetails.exports)
    .map(function readControlName(publishedPath) {
      return basename(publishedPath)
    })
    .filter(function isThemeScene(controlName) {
      return controlName.endsWith('-scene')
    })

  function listCopiedThemeScenes(controlName) {
    const files = listComponentFiles(sourceDirectory, controlName)

    return themeScenes.filter(function isCopied(sceneName) {
      return files.includes(join(sourceDirectory, `${sceneName}.ts`))
    })
  }

  expect(themeScenes).toContain('skeleton-scene')
  expect(listCopiedThemeScenes('theme-toggle')).toEqual([])
  expect(listFilesThatPlayScenes('theme-toggle')).toEqual([])
  expect(listFilesThatPlayScenes('skeleton-scene')).toContain(
    'theme-scene-player.ts',
  )

  for (const sceneName of themeScenes) {
    expect(listCopiedThemeScenes(sceneName)).toEqual([sceneName])
  }
}

function bringsThePainterOnlyForPaintedPages() {
  const scenesWithPainter = Object.keys(packageDetails.exports)
    .map(function readControlName(publishedPath) {
      return basename(publishedPath)
    })
    .filter(function isThemeScene(controlName) {
      return controlName.endsWith('-scene')
    })
    .filter(function bringsPainter(sceneName) {
      const files = listComponentFiles(sourceDirectory, sceneName)

      return files.some(function isPartOfPainter(filePath) {
        return basename(filePath).startsWith('page-p')
      })
    })

  expect(scenesWithPainter).toEqual([
    'pixels-scene',
    'station-board-scene',
    'paper-bird-scene',
    'falling-letters-scene',
  ])
}

function listsTheFileThatOnlyTheWebUses() {
  const files = listComponentFiles(sourceDirectory, 'cross-fade')
  const names = files?.map(function readName(filePath) {
    return filePath.split('/').at(-1)
  })

  expect(names).toContain('cross-fade-focus.ts')
  expect(names).toContain('cross-fade-focus.web.ts')
}

describe('listComponentFiles', function describeListComponentFiles() {
  test('a scene brings no other scene with it', bringsNoOtherScene)
  test(
    'Illustration brings none of the scenes with a file of their own',
    bringsOnlyTheTwelve,
  )
  test(
    'the theme toggle brings no scene and nothing that plays one, and a theme scene brings only itself',
    bringsOnlyTheThemeSceneYouPick,
  )
  test(
    'only a scene that moves pieces of a page brings the files that paint it',
    bringsThePainterOnlyForPaintedPages,
  )
  test(
    'also lists the file that takes its place on the web',
    listsTheFileThatOnlyTheWebUses,
  )

  test(
    'lists the button and its local imports',
    listsTheButtonAndItsLocalImports,
  )
  test('lists the web version of a file too', listsTheWebVersionOfAFile)
})

function copiesTheButtonAgainWhenTheCopyMatches() {
  const destinationDirectory = mkdtempSync(join(tmpdir(), 'touchmade-add-'))

  try {
    copyComponentFiles({
      sourceDirectory,
      name: 'button',
      destinationDirectory,
    })

    const writtenAgain = copyComponentFiles({
      sourceDirectory,
      name: 'button',
      destinationDirectory,
    })

    expect(writtenAgain).toEqual({ written: [], kept: [] })
  } finally {
    rmSync(destinationDirectory, { recursive: true })
  }
}

function keepsAChangedCopyAndAddsTheRest() {
  const destinationDirectory = mkdtempSync(join(tmpdir(), 'touchmade-add-'))
  const designCopy = join(destinationDirectory, 'design.ts')
  const switchCopy = join(destinationDirectory, 'switch.tsx')

  try {
    writeFileSync(designCopy, '// my own brand\n')

    const added = copyComponentFiles({
      sourceDirectory,
      name: 'switch',
      destinationDirectory,
    })

    expect(readFileSync(designCopy, 'utf8')).toBe('// my own brand\n')
    expect(added?.kept).toEqual([designCopy])
    expect(added?.written).toContain(switchCopy)
  } finally {
    rmSync(destinationDirectory, { recursive: true })
  }
}

function replacesAChangedCopyWhenAsked() {
  const destinationDirectory = mkdtempSync(join(tmpdir(), 'touchmade-add-'))
  const designCopy = join(destinationDirectory, 'design.ts')

  try {
    writeFileSync(designCopy, '// my own brand\n')

    const added = copyComponentFiles({
      sourceDirectory,
      name: 'switch',
      destinationDirectory,
      isReplacing: true,
    })

    expect(readFileSync(designCopy, 'utf8')).toContain('createDesign')
    expect(added?.kept).toEqual([])
  } finally {
    rmSync(destinationDirectory, { recursive: true })
  }
}

const CONTROLS_THAT_FOLLOW_UNTITLED_UI = [
  'activity-gauge',
  'badge-link',
  'date-picker',
  'empty',
  'featured-icon',
  'file-upload',
  'header-navigation',
  'mobile-app-store-buttons',
  'pagination',
  'sidebar',
  'social-button',
  'table',
  'tabs',
  'utility-buttons',
]

const FILES_WITH_WORK_OF_OTHERS = [
  ...CONTROLS_THAT_FOLLOW_UNTITLED_UI.map(function describeFile(control) {
    return {
      control,
      file: `${control}.tsx`,
      authors: ['Copyright (c) 2025 Untitled UI'],
    }
  }),
  {
    control: 'flag',
    file: 'flag.tsx',
    authors: ['@catamphetamine', 'Ben Darlow', 'HatScripts'],
  },
  {
    control: 'brand-icon',
    file: 'brand-icon-svgs.ts',
    authors: ['Untitled UI', 'Bootstrap Authors', 'VK LLC'],
  },
  {
    control: 'phone-field',
    file: 'phone-field-shapes.ts',
    authors: ['The Libphonenumber Authors'],
  },
]

function keepsTheLicenseNoteInACopy() {
  const destinationDirectory = mkdtempSync(join(tmpdir(), 'touchmade-add-'))

  try {
    for (const { control, file, authors } of FILES_WITH_WORK_OF_OTHERS) {
      copyComponentFiles({
        sourceDirectory,
        name: control,
        destinationDirectory,
      })

      const copy = readFileSync(join(destinationDirectory, file), 'utf8')

      for (const author of authors) {
        expect(copy).toContain(author)
      }

      // The full texts aren't copied, so the note needs their whole address.
      expect(copy).toContain('https://github.com/touchmade/touchmade/')
    }
  } finally {
    rmSync(destinationDirectory, { recursive: true })
  }
}

const LICENSES_ADDRESS = 'packages/ui/licenses'

// Some controls bring a file with work of others along, such as a table.
function bringsOnlyTheNotesItNeeds() {
  const namesOfFilesWithWorkOfOthers = FILES_WITH_WORK_OF_OTHERS.map(
    function readFileName({ file }) {
      return file
    },
  )

  for (const path of Object.keys(packageDetails.exports)) {
    const control = path.replace('./', '')
    const copiedFiles = listComponentFiles(sourceDirectory, control)

    const filesThatNeedANote = copiedFiles.filter(function needsNote(filePath) {
      return namesOfFilesWithWorkOfOthers.includes(basename(filePath))
    })
    const filesWithANote = copiedFiles.filter(function hasNote(filePath) {
      return readFileSync(filePath, 'utf8').includes(LICENSES_ADDRESS)
    })

    expect(filesWithANote, control).toEqual(filesThatNeedANote)
  }
}

function namesEveryControlThatFollowsUntitledUi() {
  const licenseFile = new URL('../licenses/untitled-ui.txt', import.meta.url)
  const licenseNote = readFileSync(licenseFile, 'utf8')

  for (const control of CONTROLS_THAT_FOLLOW_UNTITLED_UI) {
    expect(licenseNote).toContain(control)
  }
}

// Milliseconds. Two seconds alone, more while other tests run beside it.
const TIME_TO_READ_EVERY_CONTROL = 30_000

function publishesTheLicenseNotes() {
  expect(packageDetails.files).toContain('licenses')
}

describe('license notes', function describeLicenseNotes() {
  test(
    'a copied file names whose work is in it and links to the license',
    keepsTheLicenseNoteInACopy,
  )
  test(
    'a control brings the note of every open source part it needs, and our own bring none',
    bringsOnlyTheNotesItNeeds,
    TIME_TO_READ_EVERY_CONTROL,
  )
  test(
    'the full license names every control that follows Untitled UI',
    namesEveryControlThatFollowsUntitledUi,
  )
  test(
    'the npm package brings the full license notes',
    publishesTheLicenseNotes,
  )
})

describe('copyComponentFiles', function describeCopyComponentFiles() {
  test(
    'copies the button into the destination',
    copiesTheButtonIntoTheDestination,
  )
  test(
    'copies the button again when the copy matches',
    copiesTheButtonAgainWhenTheCopyMatches,
  )
  test(
    'keeps a file you changed and adds the rest',
    keepsAChangedCopyAndAddsTheRest,
  )
  test(
    'replaces a file you changed when you ask for it',
    replacesAChangedCopyWhenAsked,
  )
})

function runsTheCliThroughASymlink() {
  const root = mkdtempSync(join(tmpdir(), 'touchmade-cli-'))
  const cliPath = join(sourceDirectory, 'add-component.mjs')
  const linkPath = join(root, 'touchmade')

  try {
    symlinkSync(cliPath, linkPath)

    execFileSync(process.execPath, [linkPath, 'add', 'button'], { cwd: root })

    const buttonCopy = readFileSync(
      join(root, 'components', 'ui', 'button.tsx'),
      'utf8',
    )

    expect(buttonCopy).toContain('export function Button')
  } finally {
    rmSync(root, { recursive: true })
  }
}

function saysWhichFilesItKept() {
  const root = mkdtempSync(join(tmpdir(), 'touchmade-cli-'))
  const cliPath = join(sourceDirectory, 'add-component.mjs')
  const designCopy = join(root, 'components', 'ui', 'design.ts')

  try {
    mkdirSync(join(root, 'components', 'ui'), { recursive: true })
    writeFileSync(designCopy, '// my own brand\n')

    const addSwitch = [cliPath, 'add', 'switch']
    const messages = execFileSync(process.execPath, addSwitch, {
      cwd: root,
      encoding: 'utf8',
    })

    expect(messages).toContain('Kept 1 file')
    expect(messages).toContain('design.ts')
    expect(messages).toContain('npx touchmade add switch --replace')
  } finally {
    rmSync(root, { recursive: true })
  }
}

function saysAKeptFileCanBeFromAnOlderVersion() {
  const root = mkdtempSync(join(tmpdir(), 'touchmade-cli-'))
  const cliPath = join(sourceDirectory, 'add-component.mjs')
  const copiedFolder = join(root, 'components', 'ui')

  try {
    mkdirSync(copiedFolder, { recursive: true })
    writeFileSync(join(copiedFolder, 'button.tsx'), '// from version 2\n')
    writeFileSync(join(copiedFolder, 'design.ts'), '// from version 2\n')

    const messages = execFileSync(process.execPath, [cliPath, 'add', 'alert'], {
      cwd: root,
      encoding: 'utf8',
    })

    expect(messages).toContain('Kept 2 files')
    expect(messages).toContain(
      'You changed them, or they come from an older version.',
    )
  } finally {
    rmSync(root, { recursive: true })
  }
}

function runCliInANewApp(cliWords, checkApp) {
  const root = mkdtempSync(join(tmpdir(), 'touchmade-cli-'))
  const cliPath = join(sourceDirectory, 'add-component.mjs')

  try {
    const outcome = spawnSync(process.execPath, [cliPath, ...cliWords], {
      cwd: root,
      encoding: 'utf8',
    })

    checkApp(outcome, join(root, 'components', 'ui'))
  } finally {
    rmSync(root, { recursive: true })
  }
}

function copiesEveryNameInOneCommand() {
  const cliWords = ['add', 'button', 'card', 'day-ring']

  runCliInANewApp(cliWords, function hasAllThree(outcome, copiedFolder) {
    expect(outcome.status).toBe(0)

    for (const fileName of ['button.tsx', 'card.tsx', 'day-ring.tsx']) {
      const copy = join(copiedFolder, fileName)
      const printedLines = outcome.stdout.split('\n')
      const linesWithTheCopy = printedLines.filter(function namesTheCopy(line) {
        return line.endsWith(join('components', 'ui', fileName))
      })

      expect(existsSync(copy)).toBe(true)
      expect(linesWithTheCopy).toHaveLength(1)
    }
  })
}

function copiesNothingWhenOneNameIsWrong() {
  const cliWords = ['add', 'button', 'crad', 'day-rign']

  runCliInANewApp(cliWords, function hasNoFiles(outcome, copiedFolder) {
    expect(outcome.status).toBe(2)
    expect(outcome.stderr).toContain('unknown component "crad"')
    expect(outcome.stderr).toContain('unknown component "day-rign"')
    expect(outcome.stderr).toContain('Nothing was copied')
    expect(existsSync(copiedFolder)).toBe(false)
  })
}

function copiesNothingWhenAnOptionIsUnknown() {
  const cliWords = ['add', 'button', '--replcae']

  runCliInANewApp(cliWords, function hasNoFiles(outcome, copiedFolder) {
    expect(outcome.status).toBe(2)
    expect(outcome.stderr).toContain('unknown option "--replcae"')
    expect(outcome.stderr).toContain('[--replace]')
    expect(existsSync(copiedFolder)).toBe(false)
  })
}

function replacesEveryNamedFileAndListsAKeptFileOnce() {
  const root = mkdtempSync(join(tmpdir(), 'touchmade-cli-'))
  const cliPath = join(sourceDirectory, 'add-component.mjs')
  const copiedFolder = join(root, 'components', 'ui')
  const designCopy = join(copiedFolder, 'design.ts')
  const addTwo = [cliPath, 'add', 'button', 'switch']

  try {
    mkdirSync(copiedFolder, { recursive: true })
    writeFileSync(designCopy, '// my own brand\n')

    const messages = execFileSync(process.execPath, addTwo, {
      cwd: root,
      encoding: 'utf8',
    })

    expect(messages).toContain('Kept 1 file')
    expect(messages).toContain('npx touchmade add button switch --replace')
    expect(readFileSync(designCopy, 'utf8')).toBe('// my own brand\n')

    execFileSync(process.execPath, [...addTwo, '--replace'], { cwd: root })

    expect(readFileSync(designCopy, 'utf8')).toContain('createDesign')
  } finally {
    rmSync(root, { recursive: true })
  }
}

test.each([
  { typed: 'buton', meant: 'button' },
  { typed: 'crad', meant: 'card' },
  { typed: 'swtich', meant: 'switch' },
  { typed: 'Button', meant: 'button' },
  { typed: 'datepicker', meant: 'date-picker' },
  { typed: 'DatePicker', meant: 'date-picker' },
  { typed: 'field-text', meant: 'text-field' },
  { typed: 'checkboxes', meant: 'checkbox' },
  { typed: 'button,card', meant: 'button' },
])('someone who types $typed is pointed to $meant', ({ typed, meant }) => {
  runCliInANewApp(['add', typed], function namesTheMeantOne(outcome) {
    const suggestionLine = outcome.stderr
      .split('\n')
      .find(function isSuggestion(line) {
        return line.startsWith('Closest names: ')
      })
    const closestNames = suggestionLine
      ?.replace('Closest names: ', '')
      .split(', ')

    expect(outcome.status).toBe(2)
    expect(closestNames).toContain(meant)
    expect(closestNames.length).toBeLessThanOrEqual(3)
  })
})

test.each([
  { oldName: 'card-header', newName: 'profile-header' },
  { oldName: 'badge-group', newName: 'badge-link' },
])(
  'the old name $oldName is answered with $newName first',
  ({ oldName, newName }) => {
    runCliInANewApp(['add', oldName], function namesTheNewOneFirst(outcome) {
      expect(outcome.status).toBe(2)
      expect(outcome.stderr).toContain(`Closest names: ${newName}`)
    })
  },
)

function suggestsNothingWhenNoNameIsAlike() {
  runCliInANewApp(['add', 'xyz'], function onlyLinksToAllNames(outcome) {
    expect(outcome.status).toBe(2)
    expect(outcome.stderr).not.toContain('Closest names')
    expect(outcome.stderr).toContain('https://touchmade.dev/components')
  })
}

describe('CLI', function describeCli() {
  test('copies every name of one command', copiesEveryNameInOneCommand)
  test(
    'copies nothing when one of the names is wrong',
    copiesNothingWhenOneNameIsWrong,
  )
  test(
    'copies nothing when it does not know an option',
    copiesNothingWhenAnOptionIsUnknown,
  )
  test(
    'suggests nothing when no name is alike',
    suggestsNothingWhenNoNameIsAlike,
  )
  test(
    'replaces the files of every name, and lists a file it kept once',
    replacesEveryNamedFileAndListsAKeptFileOnce,
  )
  test('runs through an npm-style symlink', runsTheCliThroughASymlink)
  test('says which of your files it kept', saysWhichFilesItKept)
  test(
    'says a kept file can come from an older version',
    saysAKeptFileCanBeFromAnOlderVersion,
  )
})

// The lines of the list start with their group in bold.
function listNamesInReadme(readmeFile) {
  const readme = readFileSync(new URL(readmeFile, import.meta.url), 'utf8')
  const groupLines = readme.split('\n').filter(function isGroupLine(line) {
    return line.startsWith('**') && line.includes('/components/')
  })

  return groupLines.flatMap(function readNames(line) {
    const beforeEachAddress = line.split('](').slice(0, -1)

    return beforeEachAddress.map(function readName(part) {
      return part.slice(part.lastIndexOf('[') + 1)
    })
  })
}

function addsEveryNameInTheReadmes() {
  for (const readmeFile of ['../../../README.md', '../README.md']) {
    const names = listNamesInReadme(readmeFile)
    const namesThatCannotBeAdded = names.filter(function isUnknown(name) {
      return pickComponentFile(name, sourceDirectory) == null
    })

    expect(names.length).toBeGreaterThan(300)
    expect(namesThatCannotBeAdded).toEqual([])
  }
}

function repeatsAWrongNameAndPointsToAllNames() {
  const cliPath = join(sourceDirectory, 'add-component.mjs')
  const outcome = spawnSync(process.execPath, [cliPath, 'add', 'rating'], {
    encoding: 'utf8',
  })

  expect(outcome.status).toBe(2)
  expect(outcome.stderr).toContain('unknown component "rating"')
  expect(outcome.stderr).toContain('https://touchmade.dev/components')
}

describe('names', function describeNames() {
  test('every name in both READMEs can be added', addsEveryNameInTheReadmes)
  test(
    'a wrong name is repeated in the answer, with a link to all names',
    repeatsAWrongNameAndPointsToAllNames,
  )
})
