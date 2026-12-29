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
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, test } from 'vitest'

import { settingsOfEmptyCode, writeKitCode } from './kit-command/kit-code.mjs'

const commandFile = fileURLToPath(
  new URL('./add-component.mjs', import.meta.url),
)

const kitWithAButton = writeKitCode({
  picks: ['button'],
  settings: settingsOfEmptyCode,
})

// An app of version 3: a button that somebody changed, a file of their own
// beside it, and a component that version 4 no longer has under this name.
const APP_OF_VERSION_3 = {
  'components/ui/button.tsx': `import { Pressable } from 'react-native'
import { useDesign } from './design-provider'
import { Text } from './text'
import { countPresses } from '../../statistics'

// My own change
export function Button() {}
`,
  'components/ui/design.ts': "// don't change my brand\n",
  'components/ui/design-provider.tsx': "import { design } from './design'\n",
  'components/ui/text.tsx': "import { useDesign } from './design-provider'\n",
  'components/ui/old-header.tsx': "import { Text } from './text'\n",
  'components/ui/my-own-row.tsx': 'import { Button } from "./button"\n',
  'app/index.tsx': `import { Button } from '@/components/ui/button'
import { Text } from '../components/ui/text'
import { OldHeader } from '../components/ui/old-header'
`,
  'statistics.ts': 'export function countPresses() {}\n',
  'node_modules/other/index.js': "require('../../components/ui/button')\n",
}

function openApp(files, checkApp) {
  const app = mkdtempSync(join(tmpdir(), 'touchmade-move-'))

  function readAppFile(path) {
    return readFileSync(join(app, path), 'utf8')
  }

  function runCommand(...words) {
    return spawnSync(process.execPath, [commandFile, ...words], {
      cwd: app,
      encoding: 'utf8',
    })
  }

  try {
    for (const [path, code] of Object.entries(files)) {
      mkdirSync(dirname(join(app, path)), { recursive: true })
      writeFileSync(join(app, path), code)
    }

    checkApp({ app, readAppFile, runCommand })
  } finally {
    rmSync(app, { recursive: true })
  }
}

function listFiles(folder) {
  return readdirSync(folder, { recursive: true }).toSorted()
}

function copiesNothingASecondTime() {
  openApp(APP_OF_VERSION_3, function addsButton({ app, runCommand }) {
    const filesBefore = listFiles(app)

    for (const words of [
      ['add', 'alert'],
      ['add', 'alert', '--replace'],
    ]) {
      const outcome = runCommand(...words)

      expect(outcome.status).toBe(2)
      expect(outcome.stderr).toContain('Nothing was copied')
      expect(outcome.stderr).toContain(join('components', 'ui', 'design.ts'))
      expect(outcome.stderr).toContain('npx touchmade move')
      expect(listFiles(app)).toEqual(filesBefore)
    }
  })
}

function movesWithEveryChange() {
  openApp(APP_OF_VERSION_3, function moves({ app, readAppFile, runCommand }) {
    const outcome = runCommand('move')

    expect(outcome.status).toBe(0)
    expect(existsSync(join(app, 'components/ui/button.tsx'))).toBe(false)
    expect(readAppFile('components/ui/design/design.ts')).toBe(
      "// don't change my brand\n",
    )
    expect(readAppFile('components/ui/buttons/button.tsx')).toBe(
      `import { Pressable } from 'react-native'
import { useDesign } from '../design/design-provider'
import { Text } from '../design/text'
import { countPresses } from '../../../statistics'

// My own change
export function Button() {}
`,
    )
  })
}

function correctsTheImportsOfTheApp() {
  openApp(APP_OF_VERSION_3, function moves({ readAppFile, runCommand }) {
    const { stdout } = runCommand('move')

    expect(readAppFile('app/index.tsx')).toBe(
      `import { Button } from '@/components/ui/buttons/button'
import { Text } from '../components/ui/design/text'
import { OldHeader } from '../components/ui/old-header'
`,
    )
    expect(readAppFile('components/ui/old-header.tsx')).toBe(
      "import { Text } from './design/text'\n",
    )
    expect(readAppFile('components/ui/my-own-row.tsx')).toBe(
      'import { Button } from "./buttons/button"\n',
    )
    expect(readAppFile('node_modules/other/index.js')).toBe(
      "require('../../components/ui/button')\n",
    )
    expect(stdout).toContain(join('app', 'index.tsx'))
  })
}

function addsAfterTheMove() {
  openApp(APP_OF_VERSION_3, function updates({ readAppFile, runCommand }) {
    runCommand('move')

    const outcome = runCommand('add', 'button')

    expect(outcome.status).toBe(0)
    expect(outcome.stdout).toContain('Kept 4 files')
    expect(readAppFile('components/ui/buttons/button.tsx')).toContain(
      'My own change',
    )
  })
}

function movesNothingOverAnotherFile() {
  const files = {
    ...APP_OF_VERSION_3,
    'components/ui/buttons/button.tsx': '// the newer one\n',
  }

  openApp(files, function moves({ app, readAppFile, runCommand }) {
    const filesBefore = listFiles(app)
    const outcome = runCommand('move')

    expect(outcome.status).toBe(2)
    expect(outcome.stderr).toContain('Nothing was moved')
    expect(outcome.stderr).toContain(join('components', 'ui', 'button.tsx'))
    expect(listFiles(app)).toEqual(filesBefore)
    expect(readAppFile('app/index.tsx')).toBe(files['app/index.tsx'])
  })
}

function takesAKitAfterTheMove() {
  const files = {
    ...APP_OF_VERSION_3,
    'package.json': '{ "dependencies": { "expo": "58.1.5" } }',
  }

  openApp(files, function addsKit({ app, readAppFile, runCommand }) {
    const filesBefore = listFiles(app)
    const tooEarly = runCommand('add', '--kit', kitWithAButton)

    expect(tooEarly.status).toBe(2)
    expect(tooEarly.stderr).toContain('npx touchmade move')
    expect(listFiles(app)).toEqual(filesBefore)

    runCommand('move')

    const adding = runCommand('add', '--kit', kitWithAButton)

    expect(adding.status).toBe(0)
    expect(existsSync(join(app, 'components/ui/button.tsx'))).toBe(false)
    expect(readAppFile('components/ui/buttons/button.tsx')).toContain(
      'My own change',
    )
    expect(readAppFile('kit/pieces/button.tsx')).toContain(
      "from '../../components/ui/buttons/button'",
    )
  })
}

function copiesBesideWhenAsked() {
  const files = {
    'components/ui/button.tsx': "import { Text } from './text'\n",
    'components/ui/text.tsx': '// from another kit\n',
  }

  openApp(files, function addsBeside({ readAppFile, runCommand }) {
    const outcome = runCommand('add', 'button', '--beside')

    expect(outcome.status).toBe(0)
    expect(readAppFile('components/ui/button.tsx')).toBe(
      "import { Text } from './text'\n",
    )
    expect(readAppFile('components/ui/buttons/button.tsx')).toContain(
      'export function Button',
    )
  })
}

// A new Expo app comes with a components/ui/collapsible.tsx of its own.
function leavesAFileOfTheApp() {
  const ownCode = "import { ThemedText } from '@/components/themed-text'\n"
  const files = { 'components/ui/collapsible.tsx': ownCode }

  openApp(files, function addsBeside({ readAppFile, runCommand }) {
    const moving = runCommand('move')
    const adding = runCommand('add', 'collapsible')

    expect(moving.stdout).toContain('No files of an older version')
    expect(adding.status).toBe(0)
    expect(adding.stdout).toContain('Not from Touchmade, so they stay')
    expect(readAppFile('components/ui/collapsible.tsx')).toBe(ownCode)
    expect(readAppFile('components/ui/layout/collapsible.tsx')).toContain(
      'export function Collapsible',
    )
  })
}

function saysThatNothingIsOld() {
  openApp({ 'app.json': '{}' }, function moves({ runCommand }) {
    const outcome = runCommand('move')

    expect(outcome.status).toBe(0)
    expect(outcome.stdout).toContain('No files of an older version')
  })
}

describe('an app with the files of version 3', function describeMove() {
  test('never gets a file a second time', copiesNothingASecondTime)
  test('keeps every change when its files move', movesWithEveryChange)
  test(
    'has imports that lead to the new places, and nothing else changed',
    correctsTheImportsOfTheApp,
  )
  test('adds as usual after the move, and keeps your changes', addsAfterTheMove)
  test('never loses a file under another one', movesNothingOverAnotherFile)
  test('gets a whole kit only after the move', takesAKitAfterTheMove)
  test('can leave a file of another kit where it is', copiesBesideWhenAsked)
  test('keeps a file of its own with the same name', leavesAFileOfTheApp)
  test('hears when there is nothing to move', saysThatNothingIsOld)
})
