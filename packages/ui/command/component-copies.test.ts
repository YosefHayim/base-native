// What `npx touchmade add` writes into an app since version 5.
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
import { basename, dirname, join } from 'node:path'
import { fileURLToPath, URL } from 'node:url'
import { afterEach, beforeEach, describe, expect, test } from 'vitest'
import packageDetails from '../package.json' with { type: 'json' }
import { listExports } from '../scripts/package-exports.ts'
import {
  copyComponents,
  listPublishedNames,
  planComponentCopies,
} from './component-copies.ts'
import { listKnownComponentFiles, listOwnFiles } from './component-files.ts'

const sourceDirectory = fileURLToPath(new URL('../src', import.meta.url))
const commandFile = fileURLToPath(
  new URL('./add-component.ts', import.meta.url),
)

const publishedNames = listPublishedNames()
const require = createRequire(import.meta.url)

// Node finds a file of this package the way an app does.
function isPublished(importName: string) {
  try {
    require.resolve(importName)

    return true
  } catch {
    return false
  }
}

let app = ''
let componentsFolder = ''

beforeEach(function makeApp() {
  app = mkdtempSync(join(tmpdir(), 'touchmade-copies-'))
  componentsFolder = join(app, 'components', 'ui')
  writeAppFile('package.json', '{}')
})

afterEach(function removeApp() {
  rmSync(app, { recursive: true, force: true })
})

function writeAppFile(path: string, content: string) {
  const file = join(app, path)

  mkdirSync(dirname(file), { recursive: true })
  writeFileSync(file, content)
}

function readComponent(fileName: string) {
  return readFileSync(join(componentsFolder, fileName), 'utf8')
}

function add(...names: string[]) {
  return copyComponents({
    names,
    sourceDirectory,
    destinationDirectory: componentsFolder,
  })
}

function runTouchmade(...words: string[]) {
  return spawnSync(process.execPath, [commandFile, ...words], {
    cwd: app,
    encoding: 'utf8',
  })
}

// A component and its versions for one platform.
function listOwnFileNames(name: string) {
  return listOwnFiles(sourceDirectory, name).map(
    function readFileName(filePath) {
      return basename(filePath)
    },
  )
}

function listImportsOfPackage(code: string) {
  return code
    .split(" from '")
    .slice(1)
    .map(function readImport(part) {
      return part.slice(0, part.indexOf("'"))
    })
    .filter(function isImportOfPackageOrFile(importName) {
      return importName.startsWith('touchmade/') || importName.startsWith('.')
    })
}

function listCopies(name: string) {
  return planComponentCopies({
    names: [name],
    sourceDirectory,
    destinationDirectory: componentsFolder,
  })
}

describe('a new app', function describeNewApp() {
  test('gets exactly one file for each component', function oneFileEach() {
    for (const name of publishedNames) {
      const copiedFiles = listCopies(name).map(function readPath({ path }) {
        return path
      })

      expect(copiedFiles, name).toEqual(listOwnFileNames(name))
    }
  }, 30_000)

  test('imports only what the package publishes', function onlyPublished() {
    const lostImports = publishedNames.flatMap(function checkName(name) {
      return listCopies(name).flatMap(function checkCopy({ path, content }) {
        return listImportsOfPackage(content)
          .filter(function isLost(importName) {
            return isPublished(importName) == false
          })
          .map(function describeImport(importName) {
            return `${path}: ${importName}`
          })
      })
    })

    expect(lostImports).toEqual([])
  }, 30_000)

  test('takes the button from the package until it has its own', function fromPackage() {
    add('confirm-button')

    expect(readComponent('confirm-button.tsx')).toContain("'touchmade/button'")
    expect(existsSync(join(componentsFolder, 'button.tsx'))).toBe(false)
  })

  test('uses a button added in the same command', function sameCommand() {
    add('confirm-button', 'button')

    expect(readComponent('confirm-button.tsx')).toContain("'./button'")
  })

  test('uses its own button that it already has', function ownCopyWins() {
    add('button')
    add('confirm-button')

    expect(readComponent('confirm-button.tsx')).toContain("'./button'")
  })

  test('sees no change in a file that nobody changed', function seesNoChange() {
    add('confirm-button')
    add('button')

    const [confirmButton] = listCopies('confirm-button')

    expect(confirmButton?.copyState).toBe('same')
  })

  test('uses its own copy, also when that imports nothing from the package', function ownLeafWins() {
    const ownCopy = [
      "// From 'touchmade/aspect-ratio'. This file is yours to change.",
      'export function AspectRatio({ children }) {',
      '  return children',
      '}',
    ]

    writeAppFile('components/ui/aspect-ratio.tsx', ownCopy.join('\n'))

    const [videoPlayer] = listCopies('video-player')

    expect(videoPlayer?.content).toContain("'./aspect-ratio'")
  })

  test('gets a newer package when its own is older than the command', function newerPackage() {
    writeAppFile('package.json', '{"dependencies":{"touchmade":"^0.1.0"}}')
    writeAppFile('node_modules/touchmade/package.json', '{"version":"0.1.0"}')

    const { stdout } = runTouchmade('add', 'checkbox', '--no-install')

    expect(stdout).toContain(`npm add touchmade@${packageDetails.version}`)
  })

  test('still adds when the installed package.json is broken', function brokenPackage() {
    writeAppFile('package.json', '{"dependencies":{"touchmade":"^0.1.0"}}')
    writeAppFile('node_modules/touchmade/package.json', 'half a file')

    const { status } = runTouchmade('add', 'checkbox', '--no-install')

    expect(status).toBe(0)
    expect(existsSync(join(componentsFolder, 'checkbox.tsx'))).toBe(true)
  })

  test('points earlier copies to a newly added button', function pointsEarlier() {
    add('confirm-button')

    const { connected } = add('button')

    expect(connected).toEqual([join(componentsFolder, 'confirm-button.tsx')])
    expect(readComponent('confirm-button.tsx')).toContain("'./button'")
    expect(readComponent('confirm-button.tsx')).not.toContain(
      "'touchmade/button'",
    )
  })

  test('does not use a button that has nothing to do with Touchmade', function foreignFile() {
    writeAppFile('components/ui/button.tsx', 'export function Button() {}\n')

    add('confirm-button')

    expect(readComponent('confirm-button.tsx')).toContain("'touchmade/button'")
    expect(readComponent('button.tsx')).toBe('export function Button() {}\n')
  })

  test('never makes your own button import itself', function noSelfImport() {
    const wrapper = "import { Button } from 'touchmade/button'\n"

    writeAppFile('components/ui/button.tsx', wrapper)

    add('card')

    expect(readComponent('button.tsx')).toBe(wrapper)
  })

  test('takes a second add after two components that use each other', function addsAgain() {
    runTouchmade('add', 'button', 'text', '--no-install')

    const { status, stderr } = runTouchmade('add', 'card', '--no-install')
    const again = runTouchmade('add', 'button', '--no-install')

    expect(stderr).toBe('')
    expect(status).toBe(0)
    expect(again.status).toBe(0)
  })

  test('is told the command that installs its packages', function namesCommand() {
    const { stdout } = runTouchmade('add', 'button', '--no-install')

    expect(stdout).toContain('add touchmade react-native-svg')
    expect(existsSync(join(app, 'node_modules'))).toBe(false)
  })

  test('installs no drawing library for icons of plain lines', function plainLines() {
    const { stdout } = runTouchmade('add', 'accordion', '--no-install')

    expect(stdout).toContain('add touchmade')
    expect(stdout).not.toContain('react-native-svg')
  })
})

describe('an app from version 4', function describeVersion4() {
  test('keeps getting every file, in folders', function staysComplete() {
    writeAppFile('components/ui/design/design.ts', '// my design\n')

    add('button')

    const wantedFiles = listKnownComponentFiles(sourceDirectory, 'button')
    const copiedFiles = readdirSync(componentsFolder, {
      recursive: true,
      withFileTypes: true,
    }).filter(function isFile(entry) {
      return entry.isFile()
    })

    expect(copiedFiles).toHaveLength(wantedFiles.length)
    expect(readComponent('buttons/button.tsx')).not.toContain('touchmade/')
    expect(readComponent('design/design.ts')).toBe('// my design\n')
  })

  test('gets the parts of a component beside it, as before', function keepsItsFolders() {
    writeAppFile('components/ui/design/design.ts', '// my design\n')

    add('copy-button')

    const copyButton = readComponent('buttons/copy-button.tsx')
    const parts = readComponent('buttons/copy-button-parts.tsx')

    expect(copyButton).toContain("from './copy-button-parts'")
    expect(copyButton).toContain("from '../design/touchmade'")
    expect(parts).toContain("from '../design/design'")
  })
})

test('the copied moving number imports only what the package shares', function compilesInAnApp() {
  const [copy] = planComponentCopies({
    names: ['moving-number'],
    sourceDirectory,
    destinationDirectory: join(sourceDirectory, 'an-app-that-is-not-there'),
  })

  if (copy == null) {
    throw new Error('moving-number has no copy')
  }

  const packageImports = copy.content
    .split('\n')
    .filter(function takesFromThePackage(line) {
      return line.includes("from 'touchmade/")
    })
    .map(function readImportName(line) {
      return line.split("'")[1] ?? ''
    })

  const missingImports = packageImports.filter(function isMissing(importName) {
    return isPublished(importName) == false
  })

  expect(packageImports.length).toBeGreaterThan(0)
  expect(missingImports).toEqual([])
})

test('package.json publishes exactly what the copies can import', function upToDate() {
  expect(packageDetails.exports).toEqual(listExports())
  // It reads every file of the kit, which takes a while on a busy computer.
}, 30000)
