import { spawnSync } from 'node:child_process'
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  realpathSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { afterEach, beforeEach, describe, expect, test } from 'vitest'

import { settingsOfEmptyCode, writeKitCode } from './kit-code.mjs'
import { compareLines } from './line-differences.mjs'

/**
 * @import { ComparedLine } from './line-differences.mjs'
 */

const commandFile = fileURLToPath(
  new URL('./add-component.mjs', import.meta.url),
)

let workFolder = ''
let app = ''

beforeEach(function makeApp() {
  workFolder = realpathSync(mkdtempSync(join(tmpdir(), 'touchmade-commands-')))
  app = join(workFolder, 'my-app')

  writeAppFile(
    'package.json',
    JSON.stringify({ dependencies: { expo: '~58.1.5' } }),
  )
})

afterEach(function removeWorkFolder() {
  rmSync(workFolder, { recursive: true, force: true })
})

/**
 * @param {string} path
 * @param {string} content
 */
function writeAppFile(path, content) {
  const file = join(app, path)

  mkdirSync(dirname(file), { recursive: true })
  writeFileSync(file, content)
}

/** @param {string} path */
function readAppFile(path) {
  return readFileSync(join(app, path), 'utf8')
}

/** @param {readonly string[]} words */
function run(words, folder = app) {
  return spawnSync(process.execPath, [commandFile, ...words], {
    cwd: folder,
    encoding: 'utf8',
    env: { ...process.env, NO_COLOR: '1', FORCE_COLOR: undefined },
  })
}

/** @param {ComparedLine | undefined} comparedLine */
function listStrongWords(comparedLine) {
  return comparedLine?.parts
    .filter(function isStrong({ isChanged }) {
      return isChanged
    })
    .map(function readText({ text }) {
      return text
    })
}

function listAppFiles() {
  return readdirSync(app, { recursive: true }).sort()
}

const BUTTON = 'components/ui/button.tsx'
const BUTTON_OF_VERSION_4 = 'components/ui/buttons/button.tsx'

// An app from version 4 has the design among its files, and goes on that way.
function makeAppOfVersion4(designCode = '// my design\n') {
  writeAppFile('components/ui/design/design.ts', designCode)
}

// One line of the button, as somebody would change it.
function changeButton(path = BUTTON) {
  const code = readAppFile(path)

  writeAppFile(path, `// my own button\n${code}`)
}

describe('init', function describeInit() {
  test('a new app with a src folder gets its components there', function savesSrc() {
    mkdirSync(join(app, 'src'))

    const { status } = run(['init'])

    expect(status).toBe(0)
    expect(JSON.parse(readAppFile('touchmade.json'))).toEqual({
      componentsFolder: 'src/components/ui',
    })
    expect(readdirSync(join(app, 'src/components/ui'))).toEqual([
      'app-design.tsx',
    ])
  })

  test('an app from version 4 gets its design files', function bringsDesign() {
    makeAppOfVersion4()

    expect(run(['init', '--no-install']).status).toBe(0)
    expect(
      existsSync(join(app, 'components/ui/design/design-provider.tsx')),
    ).toBe(true)
    expect(existsSync(join(app, 'components/ui/app-design.tsx'))).toBe(false)
  })

  test('the components go to the saved folder, from any folder of the app', function usesSaved() {
    run(['init', '--path', 'source/kit'])
    mkdirSync(join(app, 'source/screens'), { recursive: true })

    run(['add', 'button'], join(app, 'source/screens'))

    expect(existsSync(join(app, 'source/kit/button.tsx'))).toBe(true)
    expect(existsSync(join(app, 'source/screens/components'))).toBe(false)
  })

  test('an app that has components already keeps their folder', function keepsFolder() {
    // Added before the app had a src folder, so they lie beside it.
    run(['add', 'button'])
    mkdirSync(join(app, 'src'))

    run(['init'])

    expect(JSON.parse(readAppFile('touchmade.json'))).toEqual({
      componentsFolder: 'components/ui',
    })
  })

  test('saved settings only change with --force', function asksForForce() {
    run(['init', '--path', 'first'])

    const secondTry = run(['init', '--path', 'second'])

    expect(secondTry.status).toBe(2)
    expect(readAppFile('touchmade.json')).toContain('first')

    run(['init', '--path', 'second', '--force'])

    expect(readAppFile('touchmade.json')).toContain('second')
  })

  test('--force without a folder keeps the saved one', function keepsSaved() {
    mkdirSync(join(app, 'src'))
    run(['init', '--path', 'source/kit'])

    run(['init', '--force'])

    expect(readAppFile('touchmade.json')).toContain('source/kit')
    expect(existsSync(join(app, 'src/components'))).toBe(false)
  })

  test('the components can lie at the start of the app', function takesAppFolder() {
    run(['init', '--path', '.'])

    expect(run(['add', 'button']).status).toBe(0)
    expect(existsSync(join(app, 'button.tsx'))).toBe(true)
  })

  test('a file is no place for components, and nothing is saved', function refusesFile() {
    writeAppFile('notes', 'mine')

    const { status, stderr } = run(['init', '--path', 'notes/ui'])

    expect(status).toBe(2)
    expect(stderr).toContain('is a file')
    expect(existsSync(join(app, 'touchmade.json'))).toBe(false)
  })

  test('without an app nothing is written', function refusesOtherFolders() {
    const emptyFolder = join(workFolder, 'empty')

    mkdirSync(emptyFolder)

    expect(run(['init'], emptyFolder).status).toBe(2)
    expect(readdirSync(emptyFolder)).toEqual([])
  })

  test('settings that nobody can read are named, not ignored', function namesBroken() {
    writeAppFile('touchmade.json', '{ "componentsFolder": ')

    const { status, stderr } = run(['add', 'button'])

    expect(status).toBe(2)
    expect(stderr).toContain('touchmade.json')
    expect(existsSync(join(app, 'components'))).toBe(false)
  })
})

describe('a folder outside the app', function describeOutside() {
  test.each([
    ['by --path', ['add', 'button', '--path', '../other']],
    ['by init', ['init', '--path', '../other']],
  ])('is refused when it is named %s', function refuses(_way, words) {
    const { status, stderr } = run(words)

    expect(status).toBe(2)
    expect(stderr).toContain('outside this app')
    expect(existsSync(join(workFolder, 'other'))).toBe(false)
  })

  test('is refused when touchmade.json names it', function refusesSaved() {
    writeAppFile('touchmade.json', '{ "componentsFolder": "../other" }')

    expect(run(['add', 'button']).status).toBe(2)
    expect(existsSync(join(workFolder, 'other'))).toBe(false)
  })

  test('is refused when a link leads there', function refusesLink() {
    const otherFolder = join(workFolder, 'other')

    mkdirSync(otherFolder)
    symlinkSync(otherFolder, join(app, 'shared'))

    expect(run(['add', 'button', '--path', 'shared/ui']).status).toBe(2)
    expect(readdirSync(otherFolder)).toEqual([])
  })

  test.each([
    ['one folder of the components', 'components/ui/buttons', 'other'],
    ['one file', BUTTON_OF_VERSION_4, 'other/button.tsx'],
    ['a folder that is gone', 'components/ui/buttons', 'gone'],
  ])('is refused when %s is a link', function refusesDeepLink(_, link, target) {
    const otherFolder = join(workFolder, 'other')

    makeAppOfVersion4()
    mkdirSync(otherFolder)
    mkdirSync(dirname(join(app, link)), { recursive: true })
    symlinkSync(join(workFolder, target), join(app, link))

    const filesBefore = listAppFiles()
    const { status, stderr } = run(['add', 'button', '--overwrite'])

    expect(status).toBe(2)
    expect(stderr).toContain('Nothing was written')
    expect(readdirSync(otherFolder)).toEqual([])
    expect(listAppFiles()).toEqual(filesBefore)
  })

  test('is refused when the one file of a component is a link', function refusesFileLink() {
    const link = join(app, BUTTON)

    mkdirSync(dirname(link), { recursive: true })
    writeFileSync(join(workFolder, 'button.tsx'), 'mine')
    symlinkSync(join(workFolder, 'button.tsx'), link)

    const { status, stderr } = run(['add', 'button', '--overwrite'])

    expect(status).toBe(2)
    expect(stderr).toContain('Nothing was written')
    expect(readFileSync(link, 'utf8')).toBe('mine')
  })

  test('is refused when a kit would go through a link', function refusesKitLink() {
    const otherFolder = join(workFolder, 'other')
    const code = writeKitCode({
      picks: ['button'],
      settings: settingsOfEmptyCode,
    })

    mkdirSync(otherFolder)
    symlinkSync(otherFolder, join(app, 'kit'))

    expect(run(['add', '--kit', code]).status).toBe(2)
    expect(readdirSync(otherFolder)).toEqual([])
  })
})

test('a file in the place of a folder is named, and nothing is written', function namesFile() {
  makeAppOfVersion4()
  writeAppFile('components/ui/buttons', 'mine')

  const { status, stderr } = run(['add', 'button'])

  expect(status).toBe(2)
  expect(stderr).toContain('components/ui/buttons is a file')
  expect(readAppFile('components/ui/buttons')).toBe('mine')
})

describe('looking before you add', function describeLooking() {
  test.each(['--dry-run', '--diff', '--view'])(
    '%s writes nothing, even together with --overwrite',
    function writesNothing(option) {
      run(['add', 'button'])
      changeButton()

      const filesBefore = listAppFiles()
      const buttonBefore = readAppFile(BUTTON)

      const { status } = run(['add', 'button', 'chart', option, '--overwrite'])

      expect(status).toBe(0)
      expect(listAppFiles()).toEqual(filesBefore)
      expect(readAppFile(BUTTON)).toBe(buttonBefore)
    },
  )

  test('--dry-run names the new files and the ones that stay', function namesFiles() {
    run(['add', 'button'])
    changeButton()

    const { stdout } = run(['add', 'button', 'card', '--dry-run'])
    const [newFiles, keptFiles] = stdout.split('Kept, because')

    expect(newFiles).toContain(join('ui', 'card.tsx'))
    expect(keptFiles).toContain(join('ui', 'button.tsx'))
  })

  test('--diff shows your line, and no line that is the same everywhere', function showsLines() {
    run(['add', 'button'])
    changeButton()

    const { stdout } = run(['add', 'button', '--diff'])
    const changedLines = stdout.split('\n').filter(function isChange(line) {
      return line.startsWith('- ') && line.includes('is your line') == false
    })

    expect(changedLines).toEqual(['- // my own button'])
  })

  test('--diff makes the words that changed stronger than their line', function marksWords() {
    const kitLines = 'const height = design.controlHeight\nconst gap = 8\n'
    const appLines = 'const height = 56\nconst gap = 8\n'

    const [removed, added] = compareLines(appLines, kitLines)

    expect(listStrongWords(removed)).toEqual(['56'])
    expect(listStrongWords(added)).toEqual(['design', '.', 'controlHeight'])
  })

  test('two lines without a common word have no stronger words', function marksNone() {
    const lines = compareLines('const gap = 8', 'export { Button }')

    expect(lines.flatMap(listStrongWords)).toEqual([])
  })

  test('--diff is red and green in a terminal, and plain in a file', function hasColors() {
    run(['add', 'button'])
    changeButton()

    const words = [commandFile, 'add', 'button', '--diff']
    const inTerminal = spawnSync(process.execPath, words, {
      cwd: app,
      encoding: 'utf8',
      env: { ...process.env, NO_COLOR: undefined, FORCE_COLOR: '1' },
    })

    const changedLine = inTerminal.stdout
      .split('\n')
      .find(function isMyLine(line) {
        return line.includes('my own button')
      })

    expect(changedLine).toContain('\u001B[31m- ')
    expect(changedLine).toContain('\u001B[31m// my own button')
    expect(run(['add', 'button', '--diff']).stdout).not.toContain('\u001B[')
  })

  test('--diff of one file leaves out the others', function showsOneFile() {
    makeAppOfVersion4()
    run(['add', 'button', '--no-install'])
    changeButton(BUTTON_OF_VERSION_4)

    const { stdout } = run(['add', 'button', '--diff', 'buttons/button.tsx'])

    expect(stdout).toContain('- // my own button')
    expect(stdout).not.toContain('my design')
  })

  test('--diff counts other formatting as no change of yours', function ignoresFormat() {
    run(['add', 'button'])

    // A formatter changes the quotes of the code, and no comment.
    const formattedLines = readAppFile(BUTTON)
      .split('\n')
      .map(function changeQuotes(line) {
        if (line.includes('//')) {
          return line
        }

        return line.replaceAll("'", '"')
      })

    writeAppFile(BUTTON, formattedLines.join('\n'))

    const { stdout } = run(['add', 'button', '--diff'])

    expect(stdout).toContain(
      'Only spaces, quotes, commas or semicolons are different (1)',
    )
    expect(stdout).not.toContain('\n- ')
  })
})

describe('taking the new version', function describeOverwriting() {
  test('a file you changed stays until you ask', function keepsChange() {
    run(['add', 'button'])
    changeButton()

    const { stdout } = run(['add', 'button'])

    expect(readAppFile(BUTTON)).toContain('my own button')
    expect(stdout).toContain('npx touchmade add button --overwrite')
    expect(stdout).toContain('npx touchmade add button --diff')
  })

  test.each(['--overwrite', '-o'])(
    '%s takes the new file',
    function takesNewFile(option) {
      run(['add', 'button'])

      const newButton = readAppFile(BUTTON)

      changeButton()
      run(['add', 'button', option])

      expect(newButton).toContain('export function Button')
      expect(readAppFile(BUTTON)).toBe(newButton)
    },
  )

  test('the command it suggests changes the same app and folder', function suggestsSame() {
    const words = ['add', 'button', '--path', 'my kit', '--cwd', 'my-app']

    run(words, workFolder)
    writeAppFile('my kit/button.tsx', '// my own button\n')

    const { stdout } = run(words, workFolder)

    expect(stdout).toContain(
      'npx touchmade add button --path "my kit" --cwd "my-app" --overwrite',
    )
  })

  test('--all brings every component', function bringsAll() {
    const { status } = run(['add', '--all'])

    expect(status).toBe(0)

    const { components } = JSON.parse(run(['info', '--json']).stdout)
    const { total } = JSON.parse(run(['search', '--json']).stdout)

    expect(components).toHaveLength(total)
    expect(total).toBeGreaterThan(300)
  }, 30000)
})

describe('finding out', function describeFindingOut() {
  test('search finds a component by what it is for', function findsByUse() {
    const { stdout } = run(['search', 'bedtime'])

    expect(stdout).toContain('day-ring')
    expect(stdout).not.toContain('button')
  })

  test('search gives one page after the other', function givesPages() {
    const all = JSON.parse(run(['search', 'chart', '--json']).stdout)
    const second = JSON.parse(
      run(['list', '-q', 'chart', '-l', '1', '-o', '1', '--json']).stdout,
    )

    expect(second.total).toBe(all.total)
    expect(second.components).toEqual([all.components[1]])
  })

  test('search takes the start of a word, not the middle of one', function takesStart() {
    const { components } = JSON.parse(run(['search', 'ring', '--json']).stdout)
    const names = components.map(
      /** @param {{ name: string }} component */
      function readName({ name }) {
        return name
      },
    )

    expect(names).toContain('day-ring')
    // Its text says "brings back".
    expect(names).not.toContain('inbox-screen')
  })

  test('view shows the code that add would copy', function showsCode() {
    const { stdout } = run(['view', 'button'])

    run(['add', 'button'])

    expect(stdout).toContain(readAppFile(BUTTON))
  })

  test('docs leads to the page, also for two components on one page', function leadsToPage() {
    const { stdout } = run(['docs', 'button', 'rating-badge'])

    expect(stdout).toContain('https://touchmade.dev/components/button')
    expect(stdout).toContain('https://touchmade.dev/components/rating')
  })

  test('info names your components and the files you changed', function reports() {
    run(['add', 'button'])
    changeButton()

    const report = JSON.parse(run(['info', '--json']).stdout)

    expect(report.components).toContain('button')
    expect(report.components).not.toContain('chart')
    expect(report.changedFiles).toEqual(['button.tsx'])
    expect(report.packages.expo).toBe('~58.1.5')
    expect(report.packages['react-native-svg']).toBeNull()
  })
})

describe('a kit', function describeKit() {
  test('goes to the start of the app from any folder, once init has run', function findsApp() {
    const code = writeKitCode({
      picks: ['button'],
      settings: settingsOfEmptyCode,
    })

    mkdirSync(join(app, 'src/screens'), { recursive: true })
    run(['init'])

    const { status } = run(['add', '--kit', code], join(app, 'src/screens'))

    expect(status).toBe(0)
    expect(existsSync(join(app, 'kit/my-kit.tsx'))).toBe(true)
    expect(existsSync(join(app, 'src/components/ui/button.tsx'))).toBe(true)
  })
})

describe('options of every command', function describeSharedOptions() {
  test('--cwd works in another folder', function worksElsewhere() {
    run(['add', 'button', '--cwd', 'my-app'], workFolder)

    expect(existsSync(join(app, BUTTON))).toBe(true)
  })

  test('--silent prints nothing when it works, and problems still', function staysSilent() {
    expect(run(['add', 'button', '-s']).stdout).toBe('')
    expect(run(['add', 'buton', '-s']).stderr).toContain('unknown component')
  })

  test.each([
    [['add', 'button', '--path']],
    [['add', '--kit']],
    [['add', 'button', '--cwd']],
    [['search', 'button', '--limit', 'many']],
    [['info', '--no-install']],
    [['info', 'button']],
    [['constructor']],
    [[]],
  ])('%j is refused and writes nothing', function refuses(words) {
    const filesBefore = listAppFiles()

    expect(run(words).status).toBe(2)
    expect(listAppFiles()).toEqual(filesBefore)
  })
})

// An app from version 4 keeps its components in src/components/ui, without
// saying so in touchmade.json.
describe('adding to an app that has copies', function describeSecondCopies() {
  const copies = 'src/components/ui'
  const kitWithAButton = writeKitCode({
    picks: ['button'],
    settings: settingsOfEmptyCode,
  })

  beforeEach(function makeAppWithCopies() {
    writeAppFile(`${copies}/design/design-provider.tsx`, '// my design\n')
  })

  test('uses them, from any folder of the app', function neverMakesASecondCopy() {
    mkdirSync(join(app, 'screens'))

    for (const words of [
      ['add', 'card'],
      ['add', '--kit', kitWithAButton],
    ]) {
      expect(run(words).status).toBe(0)
    }

    expect(run(['add', 'switch'], join(app, 'screens')).status).toBe(0)
    expect(existsSync(join(app, copies, 'layout/card.tsx'))).toBe(true)
    expect(existsSync(join(app, 'components'))).toBe(false)
    expect(existsSync(join(app, 'screens/components'))).toBe(false)
  })

  test('connects a kit to the copies in src', function connectsAKit() {
    const roundKit = writeKitCode({
      picks: ['button'],
      settings: { ...settingsOfEmptyCode, corners: 'round' },
    })

    run(['add', '--kit', kitWithAButton])

    expect(readAppFile('kit/pieces/button.tsx')).toContain(
      "from '../../src/components/ui/buttons/button'",
    )

    // The design is still what the command wrote, so a second kit can change it.
    expect(run(['add', '--kit', roundKit]).stdout).toContain(
      'Your app keeps its colors',
    )
  })

  test('leaves the copies of another package alone', function skipsOtherPackage() {
    writeAppFile('website/package.json', '{ "name": "website" }')
    writeAppFile(
      'website/components/ui/design/design-provider.tsx',
      '// theirs\n',
    )

    expect(run(['add', 'card']).status).toBe(0)
    expect(existsSync(join(app, copies, 'layout/card.tsx'))).toBe(true)
  })

  test('asks when they lie in two places', function asksWhichPlace() {
    writeAppFile('other/components/ui/design/design-provider.tsx', '// more\n')

    const filesBefore = listAppFiles()
    const outcome = run(['add', 'button'])

    expect(outcome.status).toBe(2)
    expect(outcome.stderr).toContain(join(app, copies))
    expect(outcome.stderr).toContain(join(app, 'other/components/ui'))
    expect(listAppFiles()).toEqual(filesBefore)
  })
})

test('a components folder that links out of the app gets nothing', function stopsAtALink() {
  const sharedFolder = join(workFolder, 'shared')

  mkdirSync(sharedFolder)
  mkdirSync(join(app, 'components'))
  symlinkSync(sharedFolder, join(app, 'components/ui'))

  const outcome = run(['add', 'button'])

  expect(outcome.status).toBe(2)
  expect(outcome.stderr).toContain(sharedFolder)
  expect(readdirSync(sharedFolder)).toEqual([])
})
