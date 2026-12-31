import type { SpawnSyncReturns } from 'node:child_process'
import { execFileSync, spawnSync } from 'node:child_process'
import {
  existsSync,
  globSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath, URL } from 'node:url'
import { describe, expect, test } from 'vitest'
import packageDetails from '../package.json' with { type: 'json' }
import { copyComponents, listPublishedNames } from './component-copies.ts'
import {
  listKnownComponentFiles,
  pickComponentFile,
  writeWholeFileName,
} from './component-files.ts'

// What a test looks at after the command ran.
type CheckApp = (
  outcome: SpawnSyncReturns<string>,
  copiedFolder: string,
) => void

const sourceDirectory = fileURLToPath(new URL('../src', import.meta.url))
const cliPath = fileURLToPath(new URL('./add-component.ts', import.meta.url))

// The names people add. The parts of the package are not among them.
const publishedNames = listPublishedNames()

// An app from version 4 has the design among its files, and goes on that way.
function makeAppOfVersion4() {
  const destinationDirectory = mkdtempSync(join(tmpdir(), 'touchmade-add-'))

  mkdirSync(join(destinationDirectory, 'design'))
  writeFileSync(join(destinationDirectory, 'design', 'design.ts'), '// mine\n')

  return destinationDirectory
}

function listFileNames(controlName: string) {
  return listKnownComponentFiles(sourceDirectory, controlName).map(
    writeWholeFileName,
  )
}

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
  const fileNames = listFileNames('button')

  expect(fileNames).toContain('button.tsx')
  expect(fileNames).toContain('design.ts')
  expect(fileNames).toContain('entrance.tsx')
}

function listsTheWebVersionOfAFile() {
  const fileNames = listFileNames('thumb-menu')

  expect(fileNames).toContain('thumb-menu-page-events.ts')
  expect(fileNames).toContain('thumb-menu-page-events.web.ts')
}

function copiesTheButtonIntoTheDestination() {
  const destinationDirectory = mkdtempSync(join(tmpdir(), 'touchmade-add-'))

  try {
    const { written } = copyComponents({
      sourceDirectory,
      names: ['button'],
      destinationDirectory,
    })

    expect(written).toEqual([join(destinationDirectory, 'button.tsx')])

    const buttonCopy = readFileSync(
      join(destinationDirectory, 'button.tsx'),
      'utf8',
    )

    expect(buttonCopy).toContain('export function Button')
  } finally {
    rmSync(destinationDirectory, { recursive: true })
  }
}

function findsAFileInAFolderInsideAnother() {
  const liquid = pickComponentFile('liquid', sourceDirectory)
  const jelly = pickComponentFile('jelly', sourceDirectory)
  const movementsFolder = join(sourceDirectory, 'buttons', 'press-movements')

  expect(liquid).toBe(join(movementsFolder, 'liquid', 'liquid.tsx'))
  expect(jelly).toBe(join(movementsFolder, 'jelly.tsx'))
}

function findsAPartByItsWholeName() {
  const parts = pickComponentFile('copy-button-parts', sourceDirectory)
  const partsOfNobody = pickComponentFile('parts', sourceDirectory)

  expect(parts).toBe(
    join(sourceDirectory, 'buttons', 'copy-button', 'parts.tsx'),
  )
  expect(partsOfNobody).toBeNull()
}

function bringsOnlyWhatAPlainButtonNeeds() {
  const fileNames = listFileNames('button')

  expect(fileNames).toContain('liquid.tsx')

  // A button that works, asks or counts brings these when an app needs it.
  expect(fileNames).not.toContain('status-button.tsx')
  expect(fileNames).not.toContain('confirm-button.tsx')
  expect(fileNames).not.toContain('button-unread-count.tsx')
  expect(fileNames.length).toBeLessThanOrEqual(38)
}

describe('pickComponentFile', function describePickComponentFile() {
  test('rejects a path', rejectsAPath)
  test(
    'finds a file in a folder inside another',
    findsAFileInAFolderInsideAnother,
  )
  test(
    'finds a part by the name of its component and its own',
    findsAPartByItsWholeName,
  )
  test('brings only what a plain button needs', bringsOnlyWhatAPlainButtonNeeds)
  test('rejects an unknown name', rejectsAnUnknownName)
  test('finds the button file', findsTheButtonFile)
})

const scenesWithTheirOwnFile = publishedNames.filter(
  function isScene(controlName) {
    return controlName.startsWith('illustration-')
  },
)

function listCopiedScenes(controlName: string) {
  const fileNames = listFileNames(controlName)

  return scenesWithTheirOwnFile.filter(function isCopied(sceneName) {
    return fileNames.includes(`${sceneName}.tsx`)
  })
}

function bringsNoOtherScene() {
  expect(scenesWithTheirOwnFile).toHaveLength(28)

  for (const sceneName of scenesWithTheirOwnFile) {
    expect(listCopiedScenes(sceneName)).toEqual([sceneName])
    expect(listFileNames(sceneName)).not.toContain('illustration.tsx')
  }
}

function bringsOnlyTheTwelve() {
  expect(listFileNames('illustration')).toContain('illustration-box.tsx')
  expect(listCopiedScenes('illustration')).toEqual([])
}

function listFilesThatPlayScenes(controlName: string) {
  return listFileNames(controlName).filter(function isPartOfScenes(fileName) {
    return fileName.startsWith('theme-scene') || fileName.includes('-scene.')
  })
}

function bringsOnlyTheThemeSceneYouPick() {
  const themeScenes = publishedNames.filter(function isThemeScene(controlName) {
    return controlName.endsWith('-scene')
  })

  function listCopiedThemeScenes(controlName: string) {
    const fileNames = listFileNames(controlName)

    return themeScenes.filter(function isCopied(sceneName) {
      return fileNames.includes(`${sceneName}.ts`)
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
  const scenesWithPainter = publishedNames
    .filter(function isThemeScene(controlName) {
      return controlName.endsWith('-scene')
    })
    .filter(function bringsPainter(sceneName) {
      return listFileNames(sceneName).some(function isPartOfPainter(fileName) {
        return fileName.startsWith('page-p')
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
  const fileNames = listFileNames('cross-fade')

  expect(fileNames).toContain('cross-fade-focus.ts')
  expect(fileNames).toContain('cross-fade-focus.web.ts')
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
    copyComponents({
      sourceDirectory,
      names: ['button'],
      destinationDirectory,
    })

    const writtenAgain = copyComponents({
      sourceDirectory,
      names: ['button'],
      destinationDirectory,
    })

    expect(writtenAgain).toEqual({ written: [], kept: [], connected: [] })
  } finally {
    rmSync(destinationDirectory, { recursive: true })
  }
}

function keepsAChangedCopyAndAddsTheRest() {
  const destinationDirectory = mkdtempSync(join(tmpdir(), 'touchmade-add-'))
  const designCopy = join(destinationDirectory, 'design', 'design.ts')
  const switchCopy = join(destinationDirectory, 'choices', 'switch.tsx')

  try {
    mkdirSync(dirname(designCopy))
    writeFileSync(designCopy, '// my own brand\n')

    const added = copyComponents({
      sourceDirectory,
      names: ['switch'],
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
  const designCopy = join(destinationDirectory, 'design', 'design.ts')

  try {
    mkdirSync(dirname(designCopy))
    writeFileSync(designCopy, '// my own brand\n')

    const added = copyComponents({
      sourceDirectory,
      names: ['switch'],
      destinationDirectory,
      isReplacing: true,
    })

    expect(readFileSync(designCopy, 'utf8')).toContain('createDesign')
    expect(added?.kept).toEqual([])
  } finally {
    rmSync(destinationDirectory, { recursive: true })
  }
}

const FILES_WITH_WORK_OF_OTHERS = [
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
    control: 'sign-in-screen',
    file: 'sign-in-logos.ts',
    authors: ['Untitled UI'],
  },
  {
    control: 'phone-field',
    file: 'phone-field-shapes.ts',
    authors: ['The Libphonenumber Authors'],
  },
]

function keepsTheLicenseNoteInACopy() {
  const destinationDirectory = makeAppOfVersion4()

  try {
    for (const { control, file, authors } of FILES_WITH_WORK_OF_OTHERS) {
      copyComponents({
        sourceDirectory,
        names: [control],
        destinationDirectory,
      })

      const [copiedFile] = globSync(`${destinationDirectory}/*/${file}`)

      if (copiedFile == null) {
        throw new Error(`${control} brought no ${file}`)
      }

      const copy = readFileSync(copiedFile, 'utf8')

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

  for (const control of publishedNames) {
    const copiedFiles = listKnownComponentFiles(sourceDirectory, control)

    const filesThatNeedANote = copiedFiles.filter(function needsNote(filePath) {
      const fileName = writeWholeFileName(filePath)

      return namesOfFilesWithWorkOfOthers.includes(fileName)
    })
    const filesWithANote = copiedFiles.filter(function hasNote(filePath) {
      return readFileSync(filePath, 'utf8').includes(LICENSES_ADDRESS)
    })

    expect(filesWithANote, control).toEqual(filesThatNeedANote)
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
    'the npm package brings the full license notes',
    publishesTheLicenseNotes,
  )
})

describe('copyComponents', function describeCopyComponents() {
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
  const designCopy = join(root, 'components', 'ui', 'design', 'design.ts')

  try {
    mkdirSync(dirname(designCopy), { recursive: true })
    writeFileSync(designCopy, '// my own brand\n')

    const addSwitch = [cliPath, 'add', 'switch']
    const messages = execFileSync(process.execPath, addSwitch, {
      cwd: root,
      encoding: 'utf8',
    })

    expect(messages).toContain('Kept 1 file')
    expect(messages).toContain('design.ts')
    expect(messages).toContain('npx touchmade add switch --overwrite')
  } finally {
    rmSync(root, { recursive: true })
  }
}

function saysAKeptFileCanBeFromAnOlderVersion() {
  const root = mkdtempSync(join(tmpdir(), 'touchmade-cli-'))
  const copiedFolder = join(root, 'components', 'ui')

  try {
    for (const path of ['buttons/button.tsx', 'design/design.ts']) {
      const copy = join(copiedFolder, path)

      mkdirSync(dirname(copy), { recursive: true })
      writeFileSync(copy, '// from version 4.0.0\n')
    }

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

function runCliInANewApp(cliWords: readonly string[], checkApp: CheckApp) {
  const root = mkdtempSync(join(tmpdir(), 'touchmade-cli-'))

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

    const paths = ['button.tsx', 'card.tsx', 'day-ring.tsx']

    for (const path of paths) {
      const copy = join(copiedFolder, path)
      const printedLines = outcome.stdout.split('\n')
      const linesWithTheCopy = printedLines.filter(function namesTheCopy(line) {
        return line.endsWith(join('components', 'ui', path))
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
    expect(outcome.stderr).toContain('[--overwrite]')
    expect(existsSync(copiedFolder)).toBe(false)
  })
}

function replacesEveryNamedFileAndListsAKeptFileOnce() {
  const root = mkdtempSync(join(tmpdir(), 'touchmade-cli-'))
  const copiedFolder = join(root, 'components', 'ui')
  const designCopy = join(copiedFolder, 'design', 'design.ts')
  const addTwo = [cliPath, 'add', 'button', 'switch']

  try {
    mkdirSync(dirname(designCopy), { recursive: true })
    writeFileSync(designCopy, '// my own brand\n')

    const messages = execFileSync(process.execPath, addTwo, {
      cwd: root,
      encoding: 'utf8',
    })

    expect(messages).toContain('Kept 1 file')
    expect(messages).toContain('npx touchmade add button switch --overwrite')
    expect(readFileSync(designCopy, 'utf8')).toBe('// my own brand\n')

    execFileSync(process.execPath, [...addTwo, '--overwrite'], { cwd: root })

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
    expect(closestNames?.length).toBeLessThanOrEqual(3)
  })
})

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
function listNamesInReadme(readmeFile: string) {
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
