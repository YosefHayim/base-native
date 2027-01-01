import { execFileSync } from 'node:child_process'
import {
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  statSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

import { describe, expect, test } from 'vitest'

import {
  factsFile,
  writeComponentFacts,
} from '../../../build-steps/component-facts.ts'
import {
  componentListFile,
  writeComponentList,
} from '../../../build-steps/component-list.ts'
import {
  signInLogosFile,
  writeSignInLogos,
} from '../../../build-steps/sign-in-logos.ts'
import {
  marksFile,
  writeWebsiteMarks,
} from '../../../build-steps/website-marks.ts'
import facts from './component-facts.json'

const addCommand = fileURLToPath(
  new URL(
    '../../../../../packages/ui/command/add-component.ts',
    import.meta.url,
  ),
)

type CheckedComponent = 'button' | 'date-picker' | 'cart-screen'

// Copies the component into an empty app, as a person would.
function addToEmptyApp(name: CheckedComponent) {
  const app = mkdtempSync(join(tmpdir(), 'touchmade-facts-'))

  try {
    const commandWords = execFileSync(
      process.execPath,
      [addCommand, 'add', name],
      { cwd: app, stdio: 'pipe', encoding: 'utf8' },
    )

    const folder = join(app, 'components', 'ui')
    const files = readdirSync(folder, { recursive: true, encoding: 'utf8' })
      .map(function addFolder(path) {
        return join(folder, path)
      })
      .filter(function isFile(path) {
        return statSync(path).isFile()
      })

    let bytes = 0

    for (const file of files) {
      bytes += statSync(file).size
    }

    return {
      files: files.length,
      kilobytes: Math.ceil(bytes / 1024),
      // The command says which packages the app still needs.
      needsSvg: commandWords.includes('react-native-svg'),
    }
  } finally {
    rmSync(app, { recursive: true })
  }
}

function describeFacts() {
  test.each<CheckedComponent>(['button', 'date-picker', 'cart-screen'])(
    '%s: the facts on its page are what the add command really copies',
    function matchesTheCommand(name: CheckedComponent) {
      const shownFacts = facts.byInstallCommand[`npx touchmade add ${name}`]

      expect(shownFacts).toMatchObject(addToEmptyApp(name))
    },
  )

  // Failed? Run `pnpm --filter website facts` to count again.
  test('the facts of every component are up to date with the kit', function isUpToDate() {
    expect(readFileSync(factsFile, 'utf8')).toBe(writeComponentFacts())
    // It reads every file of the kit, which takes a while on a busy computer.
  }, 30000)

  // Failed? Run `pnpm --filter website facts` to write it again.
  test('the search of the command knows every component of the website', function isTheSameList() {
    expect(readFileSync(componentListFile, 'utf8')).toBe(writeComponentList())
  })

  // Failed? Run `pnpm --filter website facts` to write them again.
  test('the brands on every page are drawn as the kit draws them', function isDrawnTheSame() {
    expect(readFileSync(marksFile, 'utf8')).toBe(writeWebsiteMarks())
  })

  // Failed? Run `pnpm --filter website facts` to write them again.
  test('the companies on a sign in screen are drawn as the kit draws them', function isDrawnTheSame() {
    expect(readFileSync(signInLogosFile, 'utf8')).toBe(writeSignInLogos())
  })
}

describe('facts about a component', describeFacts)
