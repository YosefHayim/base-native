import { spawnSync } from 'node:child_process'
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { afterEach, beforeEach, describe, expect, test } from 'vitest'

import { settingsOfEmptyCode, writeKitCode } from './kit-code.mjs'
import { kitComponents, kitRoles, kitScreens, kitTopics } from './kit-list.mjs'

const require = createRequire(import.meta.url)

/**
 * @import { PackageList } from './app-files.mjs'
 * @import { KitSettings } from './kit-code.mjs'
 */

// Node finds a file of this package the way an app does.
/** @param {string} importName */
function isPublished(importName) {
  try {
    require.resolve(importName)

    return true
  } catch {
    return false
  }
}

const commandFile = fileURLToPath(
  new URL('./add-component.mjs', import.meta.url),
)

let workFolder = ''

beforeEach(function makeWorkFolder() {
  workFolder = mkdtempSync(join(tmpdir(), 'touchmade-kit-'))
})

afterEach(function removeWorkFolder() {
  rmSync(workFolder, { recursive: true, force: true })
})

/** @param {readonly string[]} words */
function runTouchmade(words, folder = workFolder) {
  return spawnSync(process.execPath, [commandFile, ...words], {
    cwd: folder,
    encoding: 'utf8',
    env: { ...process.env, npm_config_user_agent: 'pnpm/11.0.0' },
  })
}

/**
 * @param {readonly string[]} picks
 * @param {Partial<KitSettings>} [settings]
 */
function writeCode(picks, settings = {}) {
  return writeKitCode({
    picks,
    settings: { ...settingsOfEmptyCode, ...settings },
  })
}

// An app somebody already has, with the packages and folders it needs.
/**
 * @param {object} existing
 * @param {PackageList} existing.dependencies
 * @param {string[]} [existing.folders]
 */
function makeExistingApp({ dependencies, folders = [] }) {
  const appFolder = join(workFolder, 'existing')

  mkdirSync(appFolder)
  writeFileSync(
    join(appFolder, 'package.json'),
    JSON.stringify({ dependencies }),
  )

  for (const folder of folders) {
    mkdirSync(join(appFolder, folder), { recursive: true })
  }

  return appFolder
}

/** @param {string} folder */
function listCodeFiles(folder) {
  return readdirSync(folder, { recursive: true, withFileTypes: true })
    .filter(function isCode(entry) {
      return entry.name.endsWith('.ts') || entry.name.endsWith('.tsx')
    })
    .map(function writePath(entry) {
      return join(entry.parentPath, entry.name)
    })
}

// Every import of a file next to it, and whether that file is there.
/** @param {string} appFolder */
function findBrokenImports(appFolder) {
  return listCodeFiles(appFolder).flatMap(function checkFile(filePath) {
    return readFileSync(filePath, 'utf8')
      .split(" from '")
      .slice(1)
      .map(function readImport(part) {
        return part.slice(0, part.indexOf("'"))
      })
      .filter(function isBroken(importName) {
        if (importName.startsWith('touchmade/')) {
          return isPublished(importName) == false
        }

        if (importName.startsWith('.') == false) {
          return importName.startsWith('#')
        }

        const target = resolve(dirname(filePath), importName)

        return ['.ts', '.tsx', '.native.tsx', '.web.tsx'].every(
          function isMissing(ending) {
            return existsSync(`${target}${ending}`) == false
          },
        )
      })
      .map(function describeImport(importName) {
        return `${filePath}: ${importName}`
      })
  })
}

/** @param {{ name: string }} choice */
function readName({ name }) {
  return name
}

describe('a new app from a code', function describeNewApp() {
  test('has every pick, and every file it needs', function hasEverything() {
    const picks = [...kitComponents, ...kitScreens].map(readName)

    const { status } = runTouchmade([
      'create',
      'my-app',
      '--kit',
      writeCode(picks),
      '--no-install',
    ])
    const appFolder = join(workFolder, 'my-app')

    expect(status).toBe(0)
    expect(findBrokenImports(appFolder)).toEqual([])

    for (const { name } of kitComponents) {
      expect(existsSync(join(appFolder, `kit/pieces/${name}.tsx`))).toBe(true)
    }

    // The screens are what people connect to a server, one file for each.
    for (const { name } of kitScreens) {
      expect(existsSync(join(appFolder, `kit/screens/${name}.tsx`))).toBe(true)
      expect(existsSync(join(appFolder, `kit/data/${name}.ts`))).toBe(true)
    }
  })

  test('has the design of the code', function hasDesign() {
    const code = writeCode(['button'], {
      brand: '#0f766e',
      corners: 'round',
      colorMode: 'dark',
      language: 'hebrew',
      people: 'ink',
      vibration: 'on',
      speed: 'calm',
    })

    runTouchmade(['create', 'my-app', '--kit', code, '--no-install'])

    const appFolder = join(workFolder, 'my-app')
    const design = readFileSync(join(appFolder, 'kit/app-design.tsx'), 'utf8')
    const packages = readFileSync(join(appFolder, 'package.json'), 'utf8')

    expect(design).toContain("brand: '#0f766e'")
    expect(design).toContain("corners: 'round'")
    expect(design).toContain('colorMode="dark"')
    expect(design).toContain('direction="rtl"')
    expect(design).toContain('people: inkPeople')
    expect(design).toContain("speed: 'calm'")
    expect(packages).toContain('expo-haptics')
    expect(findBrokenImports(appFolder)).toEqual([])
  })

  test('can have spaces and any letters in its name', function anyName() {
    const code = writeCode(['button'])

    for (const { name, slug } of [
      { name: 'My Shop', slug: 'my-shop' },
      { name: 'החנות שלי', slug: 'my-app' },
      { name: '7 Days', slug: 'app-7-days' },
    ]) {
      runTouchmade(['create', name, '--kit', code, '--no-install'])

      const appFolder = join(workFolder, name)
      const packages = JSON.parse(
        readFileSync(join(appFolder, 'package.json'), 'utf8'),
      )
      const { expo } = JSON.parse(
        readFileSync(join(appFolder, 'app.json'), 'utf8'),
      )

      expect(packages.name).toBe(slug)
      expect(expo.name).toBe(name)
    }
  })

  test('never goes into a folder that has files', function keepFolder() {
    const appFolder = join(workFolder, 'my-app')
    const noteFile = join(appFolder, 'note.txt')

    mkdirSync(appFolder)
    writeFileSync(noteFile, 'mine')

    const { status, stderr } = runTouchmade([
      'create',
      'my-app',
      '--kit',
      writeCode(['button']),
      '--no-install',
    ])

    expect(status).toBe(2)
    expect(stderr).toContain('already has files')
    expect(readdirSync(appFolder)).toEqual(['note.txt'])
  })

  test('goes on where an interrupted one stopped', function goOnLater() {
    const words = [
      'create',
      'my-app',
      '--kit',
      writeCode(['button']),
      '--no-install',
    ]
    const appFolder = join(workFolder, 'my-app')

    runTouchmade(words)
    rmSync(join(appFolder, 'package.json'))
    rmSync(join(appFolder, 'kit/picked.ts'))

    expect(runTouchmade(words).status).toBe(0)
    expect(existsSync(join(appFolder, 'package.json'))).toBe(true)
    expect(findBrokenImports(appFolder)).toEqual([])
  })

  test('goes on after an interrupted installation', function installLater() {
    const words = [
      'create',
      'my-app',
      '--kit',
      writeCode(['button']),
      '--no-install',
    ]
    const appFolder = join(workFolder, 'my-app')

    runTouchmade(words)
    mkdirSync(join(appFolder, 'node_modules/expo'), { recursive: true })
    writeFileSync(join(appFolder, 'node_modules/expo/index.js'), '')
    writeFileSync(join(appFolder, 'package-lock.json'), '{}')

    expect(runTouchmade(words).status).toBe(0)

    writeFileSync(join(appFolder, 'my-notes.txt'), 'mine')

    expect(runTouchmade(words).status).toBe(2)
  })

  test('takes a folder that only has git in it', function takeGitFolder() {
    mkdirSync(join(workFolder, 'my-app/.git'), { recursive: true })
    writeFileSync(join(workFolder, 'my-app/.git/HEAD'), 'main')

    const { status } = runTouchmade([
      'create',
      'my-app',
      '--kit',
      writeCode(['button']),
      '--no-install',
    ])

    expect(status).toBe(0)
  })

  test('says that a file has its name', function sayFile() {
    writeFileSync(join(workFolder, 'my-app'), 'mine')

    const { status, stderr } = runTouchmade([
      'create',
      'my-app',
      '--kit',
      writeCode(['button']),
    ])

    expect(status).toBe(2)
    expect(stderr).toContain('is a file')
    expect(stderr).not.toContain('ENOTDIR')
  })

  test('says how to go on with the package manager in use', function goOn() {
    const { stdout } = runTouchmade([
      'create',
      'my-app',
      '--kit',
      writeCode(['button']),
      '--no-install',
    ])

    expect(stdout).toContain('pnpm install')
  })

  test('stays when its packages can not be installed', function stay() {
    // Without a PATH no package manager is found, so the installation fails.
    const { status, stdout, stderr } = spawnSync(
      process.execPath,
      [commandFile, 'create', 'my-app', '--kit', writeCode(['button'])],
      { cwd: workFolder, encoding: 'utf8', env: { PATH: workFolder } },
    )

    expect(status).toBe(1)
    expect(stderr).toContain('npm could not install the packages')
    expect(stdout).toContain('npm install')
    expect(existsSync(join(workFolder, 'my-app/kit/pieces/button.tsx'))).toBe(
      true,
    )
  })
})

describe('a code that can not be used', function describeBadCodes() {
  test.each([
    { name: 'a typing mistake', code: '1-01-zz', words: 'code' },
    { name: 'a newer version', code: '2-01-f0', words: 'touchmade@latest' },
  ])('$name writes nothing and says why', function refuse({ code, words }) {
    const { status, stderr } = runTouchmade(['create', 'my-app', '--kit', code])

    expect(status).toBe(2)
    expect(stderr).toContain(words)
    expect(readdirSync(workFolder)).toEqual([])
  })

  test('a missing code shows how to write the command', function showUsage() {
    const { status, stderr } = runTouchmade(['create', 'my-app'])

    expect(status).toBe(2)
    expect(stderr).toContain('--kit <code>')
    expect(readdirSync(workFolder)).toEqual([])
  })
})

describe('a kit in an app you already have', function describeExisting() {
  const shopCode = writeCode(['stepper', 'cart-screen', 'checkout-screen'])

  test('stands under /kit beside the routes you have', function besideRoutes() {
    const appFolder = makeExistingApp({
      dependencies: { 'expo-router': '58.1.2' },
      folders: ['src/app'],
    })
    const homeRoute = join(appFolder, 'src/app/index.tsx')

    writeFileSync(homeRoute, 'export default null')

    const { status } = runTouchmade(['add', '--kit', shopCode], appFolder)

    expect(status).toBe(0)
    expect(readFileSync(homeRoute, 'utf8')).toBe('export default null')
    expect(readdirSync(join(appFolder, 'src/app/kit')).toSorted()).toEqual([
      '[screen].tsx',
      '_layout.tsx',
      'index.tsx',
    ])
    expect(findBrokenImports(appFolder)).toEqual([])
  })

  test('is one component without Expo Router', function oneComponent() {
    const appFolder = makeExistingApp({ dependencies: { expo: '58.1.5' } })

    const { stdout } = runTouchmade(['add', '--kit', shopCode], appFolder)

    expect(stdout).toContain("import { MyKit } from './kit/my-kit'")
    expect(existsSync(join(appFolder, 'app'))).toBe(false)
    expect(findBrokenImports(appFolder)).toEqual([])
  })

  test('names the packages that are missing', function namePackages() {
    const appFolder = makeExistingApp({ dependencies: { expo: '58.1.5' } })

    const { stdout } = runTouchmade(['add', '--kit', shopCode], appFolder)

    expect(stdout).toContain('npx expo install react-native-svg')
    expect(stdout).not.toContain('expo-haptics')
  })

  test('never overwrites a file you changed', function keepChanges() {
    const appFolder = makeExistingApp({ dependencies: { expo: '58.1.5' } })
    const cartData = join(appFolder, 'kit/data/cart-screen.ts')
    const stepper = join(appFolder, 'components/ui/stepper.tsx')

    runTouchmade(['add', '--kit', shopCode], appFolder)
    writeFileSync(cartData, 'my server')
    writeFileSync(stepper, 'my stepper')

    const again = runTouchmade(['add', '--kit', shopCode], appFolder)

    expect(readFileSync(cartData, 'utf8')).toBe('my server')
    expect(readFileSync(stepper, 'utf8')).toBe('my stepper')
    expect(again.stdout).toContain('Kept 1 file')
    expect(again.stdout).toContain(cartData)

    const replaced = runTouchmade(
      ['add', '--kit', shopCode, '--overwrite'],
      appFolder,
    )

    // The connection to a server is the work of a person, whatever the option.
    expect(readFileSync(cartData, 'utf8')).toBe('my server')
    expect(replaced.stdout).toContain(cartData)
    expect(readFileSync(stepper, 'utf8')).not.toBe('my stepper')
  })

  test('copies only the picks into a new app', function onlyPicks() {
    const appFolder = makeExistingApp({ dependencies: { expo: '58.1.5' } })

    runTouchmade(['add', '--kit', shopCode], appFolder)

    const copies = readdirSync(join(appFolder, 'components/ui')).toSorted()

    expect(copies).toEqual([
      'cart-screen.tsx',
      'checkout-screen.tsx',
      'stepper.tsx',
    ])
  })

  test('gives an app from version 4 every file, in folders', function version4() {
    const appFolder = makeExistingApp({
      dependencies: { expo: '58.1.5' },
      folders: ['components/ui/design'],
    })

    writeFileSync(join(appFolder, 'components/ui/design/design.ts'), '')

    const { status } = runTouchmade(
      ['add', '--kit', shopCode, '--overwrite'],
      appFolder,
    )
    const button = join(appFolder, 'components/ui/buttons/button.tsx')

    expect(status).toBe(0)
    expect(existsSync(button)).toBe(true)
    expect(findBrokenImports(appFolder)).toEqual([])
  })

  test('joins the picks of an earlier kit', function joinPicks() {
    runTouchmade([
      'create',
      'my-app',
      '--kit',
      writeCode(['cart-screen'], { brand: '#0f766e' }),
      '--no-install',
    ])

    const appFolder = join(workFolder, 'my-app')
    const cartData = join(appFolder, 'kit/data/cart-screen.ts')
    const design = join(appFolder, 'kit/app-design.tsx')

    writeFileSync(cartData, 'my server')

    const { stdout } = runTouchmade(
      ['add', '--kit', writeCode(['metric', 'search-screen'])],
      appFolder,
    )
    const picked = readFileSync(join(appFolder, 'kit/picked.ts'), 'utf8')

    expect(picked).toContain("{ name: 'metric', Piece: MetricPiece }")
    expect(picked).toContain("name: 'search-screen'")
    expect(picked).toContain("name: 'cart-screen'")
    expect(readFileSync(cartData, 'utf8')).toBe('my server')
    expect(findBrokenImports(appFolder)).toEqual([])

    // The app keeps its own colors and its own first screen.
    expect(readFileSync(design, 'utf8')).toContain('#0f766e')
    expect(stdout).toContain('Your app keeps its colors')
    expect(existsSync(join(appFolder, 'app/kit'))).toBe(false)
  })

  test('takes the colors of a second kit when you ask', function takeColors() {
    const appFolder = makeExistingApp({ dependencies: { expo: '58.1.5' } })
    const design = join(appFolder, 'kit/app-design.tsx')
    const tealCode = writeCode(['button'], { brand: '#0f766e' })
    const roundCode = writeCode(['metric'], { corners: 'round' })

    runTouchmade(['add', '--kit', tealCode], appFolder)

    // A formatter changes nothing that counts.
    const formattedDesign = readFileSync(design, 'utf8').replaceAll("'", '"')

    writeFileSync(design, formattedDesign)

    const again = runTouchmade(['add', '--kit', roundCode], appFolder)

    expect(readFileSync(design, 'utf8')).toBe(formattedDesign)
    expect(again.stdout).toContain(`add --kit ${roundCode} --overwrite`)

    runTouchmade(['add', '--kit', roundCode, '--overwrite'], appFolder)

    expect(readFileSync(design, 'utf8')).toContain("corners: 'round'")
    expect(readFileSync(design, 'utf8')).not.toContain('#0f766e')
  })

  test('never replaces a design you changed', function keepDesign() {
    const appFolder = makeExistingApp({ dependencies: { expo: '58.1.5' } })
    const design = join(appFolder, 'kit/app-design.tsx')

    runTouchmade(
      ['add', '--kit', writeCode(['button'], { brand: '#0f766e' })],
      appFolder,
    )

    const myDesign = readFileSync(design, 'utf8').replace('#0f766e', '#123456')

    writeFileSync(design, myDesign)

    const { stdout } = runTouchmade(
      ['add', '--kit', writeCode(['metric']), '--overwrite'],
      appFolder,
    )

    expect(readFileSync(design, 'utf8')).toBe(myDesign)
    expect(stdout).toContain('app-design.tsx, so your app keeps its design')
    expect(stdout).toContain('delete that file')
  })

  test('keeps a title you wrote with other spaces', function keepTitle() {
    const appFolder = makeExistingApp({ dependencies: { expo: '58.1.5' } })
    const pickedFile = join(appFolder, 'kit/picked.ts')

    runTouchmade(['add', '--kit', writeCode(['sign-in-screen'])], appFolder)

    const myList = readFileSync(pickedFile, 'utf8').replace(
      "title: 'Sign in'",
      "title: 'Signin'",
    )

    writeFileSync(pickedFile, myList)
    runTouchmade(['add', '--kit', writeCode(['metric'])], appFolder)

    expect(myList).toContain('Signin')
    expect(readFileSync(pickedFile, 'utf8')).toBe(myList)
  })

  test('says when the packages are not installed yet', function sayInstall() {
    const appFolder = makeExistingApp({ dependencies: { expo: '58.1.5' } })

    const before = runTouchmade(['add', '--kit', shopCode], appFolder)

    expect(before.stdout).toContain('pnpm install')

    mkdirSync(join(appFolder, 'node_modules'))

    const after = runTouchmade(['add', '--kit', shopCode], appFolder)

    expect(after.stdout).not.toContain('pnpm install')
  })

  test('names the lines for a list you changed yourself', function nameLines() {
    const appFolder = makeExistingApp({ dependencies: { expo: '58.1.5' } })
    const pickedFile = join(appFolder, 'kit/picked.ts')

    runTouchmade(['add', '--kit', shopCode], appFolder)

    const myList = readFileSync(pickedFile, 'utf8').replace(
      "title: 'Cart'",
      "title: 'My basket'",
    )

    writeFileSync(pickedFile, myList)

    const { stdout } = runTouchmade(
      ['add', '--kit', writeCode(['metric']), '--overwrite'],
      appFolder,
    )

    expect(readFileSync(pickedFile, 'utf8')).toBe(myList)
    expect(stdout).toContain("import { MetricPiece } from './pieces/metric'")
    expect(stdout).toContain("{ name: 'metric', Piece: MetricPiece },")
  })

  test('needs an app in the folder', function needApp() {
    const { status, stderr } = runTouchmade(['add', '--kit', shopCode])

    expect(status).toBe(2)
    expect(stderr).toContain('no app in this folder')
    expect(readdirSync(workFolder)).toEqual([])
  })
})

describe('what the page offers', function describeOffer() {
  test('has a component of every kind for every topic', function noGap() {
    for (const topic of kitTopics) {
      for (const role of kitRoles) {
        const choices = kitComponents.filter(function fits(component) {
          return component.role == role && component.topics.includes(topic)
        })

        expect(choices.length, `${topic} ${role}`).toBeGreaterThan(0)
      }
    }
  })
})
