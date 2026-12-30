import { spawnSync } from 'node:child_process'
import {
  chmodSync,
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
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, test } from 'vitest'

import { settingsOfEmptyCode, writeKitCode } from './kit-command/kit-code.mjs'

const commandFile = fileURLToPath(
  new URL('./add-component.mjs', import.meta.url),
)

const stopAfterStepFile = fileURLToPath(
  new URL('../whole-kit/keep-every-step.mjs', import.meta.url),
)
const typescriptFolder = dirname(
  dirname(createRequire(import.meta.url).resolve('typescript')),
)

const kitWithAButton = writeKitCode({
  picks: ['button'],
  settings: settingsOfEmptyCode,
})

const roundKitWithAButton = writeKitCode({
  picks: ['button'],
  settings: { ...settingsOfEmptyCode, corners: 'round' },
})

// An app of version 3: a button that somebody changed, a file of their own
// beside it, and a component that version 4 no longer has under this name.
const APP_OF_VERSION_3 = {
  'package.json': '{ "name": "my-app", "dependencies": { "expo": "58.1.5" } }',
  'tsconfig.json': '{ "compilerOptions": { "paths": { "@/*": ["./*"] } } }',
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
  const app = realpathSync(mkdtempSync(join(tmpdir(), 'touchmade-move-')))

  function readAppFile(path) {
    return readFileSync(join(app, path), 'utf8')
  }

  function runCommandIn(folder, ...words) {
    return spawnSync(process.execPath, [commandFile, ...words], {
      cwd: join(app, folder),
      encoding: 'utf8',
    })
  }

  function runCommand(...words) {
    return runCommandIn('.', ...words)
  }

  try {
    for (const [path, code] of Object.entries(files)) {
      mkdirSync(dirname(join(app, path)), { recursive: true })
      writeFileSync(join(app, path), code)
    }

    checkApp({ app, readAppFile, runCommand, runCommandIn })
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
import { Text } from '../words-and-labels/text'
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
import { Text } from '../components/ui/words-and-labels/text'
import { OldHeader } from '../components/ui/old-header'
`,
    )
    expect(readAppFile('components/ui/old-header.tsx')).toBe(
      "import { Text } from './words-and-labels/text'\n",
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

    // The fixture has a node_modules folder, so add would install for real.
    const outcome = runCommand('add', 'button', '--no-install')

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
    expect(outcome.stderr).toContain('Nothing was written')
    expect(outcome.stderr).toContain(join('components', 'ui', 'button.tsx'))
    // The one in the folder can be anything, so nobody is told to delete it.
    expect(outcome.stderr).toContain('give it another name')
    expect(listFiles(app)).toEqual(filesBefore)
    expect(readAppFile('app/index.tsx')).toBe(files['app/index.tsx'])
  })
}

function takesAKitAfterTheMove() {
  openApp(APP_OF_VERSION_3, function addsKit({ app, readAppFile, runCommand }) {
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
    // An app from version 4, which gets its files in folders.
    'components/ui/design/design.ts': '',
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
  const files = {
    'components/ui/collapsible.tsx': ownCode,
    // An app from version 4, which gets its files in folders.
    'components/ui/design/design.ts': '',
  }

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

// Everything an app consists of, with the text of every file.
function readWholeApp(app) {
  return Object.fromEntries(
    readdirSync(app, { recursive: true, withFileTypes: true })
      .filter(function isFile(entry) {
        return entry.isFile()
      })
      .map(function readFile(entry) {
        const path = join(entry.parentPath, entry.name)

        return [path.replace(app, ''), readFileSync(path, 'utf8')]
      }),
  )
}

function readMovedApp() {
  let movedApp = {}

  openApp(APP_OF_VERSION_3, function moves({ app, runCommand }) {
    runCommand('move')
    movedApp = readWholeApp(app)
  })

  return movedApp
}

function changesNothingItCanNotFinish() {
  openApp(APP_OF_VERSION_3, function moves({ app, runCommand }) {
    const lockedFile = join(app, 'app/index.tsx')
    const appBefore = readWholeApp(app)

    chmodSync(lockedFile, 0o444)

    const outcome = runCommand('move')

    expect(outcome.status).toBe(2)
    expect(outcome.stderr).toContain('Nothing was written')
    expect(outcome.stderr).toContain(lockedFile)
    expect(readWholeApp(app)).toEqual(appBefore)

    chmodSync(lockedFile, 0o644)
    runCommand('move')

    expect(readWholeApp(app)).toEqual(readMovedApp())
  })
}

// The disk after each single step of a move, as if the power went off there.
function finishesAfterEveryStep() {
  const steps = []

  openApp(APP_OF_VERSION_3, function moves({ app }) {
    const stepsFolder = `${app}-steps`

    mkdirSync(stepsFolder)

    try {
      const { status } = spawnSync(
        process.execPath,
        ['--import', stopAfterStepFile, commandFile, 'move'],
        { cwd: app, encoding: 'utf8', env: { ...process.env, stepsFolder } },
      )

      expect(status).toBe(0)

      for (const step of readdirSync(stepsFolder)) {
        const appAtThisStep = join(stepsFolder, step)

        spawnSync(process.execPath, [commandFile, 'move'], {
          cwd: appAtThisStep,
        })
        steps.push(readWholeApp(appAtThisStep))
      }
    } finally {
      rmSync(stepsFolder, { recursive: true })
    }
  })

  const movedApp = readMovedApp()

  // Four files move and three others import them.
  expect(steps.length).toBeGreaterThan(8)

  for (const appAfterSecondMove of steps) {
    expect(appAfterSecondMove).toEqual(movedApp)
  }
}

function leavesAnotherAppAlone() {
  const files = {
    ...APP_OF_VERSION_3,
    'website/package.json': '{ "name": "website" }',
    'website/tsconfig.json':
      '{ "compilerOptions": { "paths": { "@/*": ["./*"] } } }',
    'website/components/ui/button.tsx': 'export function Button() {}\n',
    'website/app/page.tsx': "import { Button } from '@/components/ui/button'\n",
    'website/app/shared.tsx':
      "import { Text } from '../../components/ui/text'\n",
  }

  openApp(files, function moves({ app, readAppFile, runCommand }) {
    const { stdout } = runCommand('move')

    for (const path of ['website/app/page.tsx', 'website/app/shared.tsx']) {
      expect(readAppFile(path)).toBe(files[path])
    }

    expect(stdout).not.toContain('page.tsx')
    expect(stdout).toContain(`${join(app, 'website/app/shared.tsx')}:1`)
    expect(stdout).toContain('../../components/ui/text')
  })
}

const APP_WITH_SRC = {
  '.git/HEAD': 'main',
  'mobile/package.json': '{ "name": "mobile" }',
  'mobile/tsconfig.json':
    '{ "compilerOptions": { "paths": { "@/*": ["./src/*"] } } }',
  'mobile/App.tsx': "import { Button } from './src/components/ui/button'\n",
  'mobile/__tests__/button.test.tsx':
    "import { Button } from '@/components/ui/button'\n",
  'mobile/.storybook/preview.tsx':
    "import { Text } from '../src/components/ui/text'\n",
  'mobile/src/components/ui/button.tsx': "import { Text } from './text'\n",
  'mobile/src/components/ui/text.tsx':
    "import { useDesign } from './design-provider'\n",
  'mobile/src/components/ui/design-provider.tsx': 'export const design = {}\n',
  'desktop/package.json': '{ "name": "desktop" }',
  'desktop/index.tsx':
    "import { Button } from '../mobile/src/components/ui/button'\n",
}

function correctsTheWholeAppFromSrc() {
  openApp(APP_WITH_SRC, function moves({ app, readAppFile, runCommandIn }) {
    const { stdout } = runCommandIn('mobile/src', 'move')

    expect(readAppFile('mobile/App.tsx')).toBe(
      "import { Button } from './src/components/ui/buttons/button'\n",
    )
    expect(readAppFile('mobile/__tests__/button.test.tsx')).toBe(
      "import { Button } from '@/components/ui/buttons/button'\n",
    )
    expect(readAppFile('mobile/.storybook/preview.tsx')).not.toContain(
      'components/ui/text',
    )
    // Another package of the same repository stays as it is, and is named.
    expect(readAppFile('desktop/index.tsx')).toBe(
      APP_WITH_SRC['desktop/index.tsx'],
    )
    expect(stdout).toContain(`${join(app, 'desktop/index.tsx')}:1`)
  })
}

function correctsEveryWayToImport() {
  const files = {
    ...APP_OF_VERSION_3,
    'tsconfig.json': `{
  // Expo makes this file.
  "extends": "./paths.json",
}`,
    'paths.json':
      '{ "compilerOptions": { "paths": { "@ui/*": ["./components/ui/*"], "@/*": ["./*"] } } }',
    'components/ui/text.tsx': `import { useDesign } from './design-provider'
import { useFonts } from '../../hooks'
import icon from './text.png'
`,
    'components/ui/text.png': 'png',
    'hooks/index.ts': 'export function useFonts() {}\n',
    'app/index.tsx': `import { Button } from '@ui/button'
const Late = lazy(() => import(\`../components/ui/text\`))
jest.mock('../components/ui/text')
jest.mock<typeof import('@/components/ui/text')>('@/components/ui/text')
const real = await vi.importActual('@/components/ui/text')
const mock = jest.createMockFromModule('@/components/ui/text')
const Later = import(/* webpackPrefetch: true */ '@/components/ui/text')
`,
    'metro.config.cjs': "require('./components/ui/design.ts')\n",
    'app/help.mdx': "import { Text } from '../components/ui/text'\n",
  }

  openApp(files, function moves({ app, readAppFile, runCommand }) {
    symlinkSync(typescriptFolder, join(app, 'node_modules/typescript'))

    const { status, stdout } = runCommand('move')

    expect(status).toBe(0)
    expect(
      readAppFile('app/index.tsx'),
    ).toBe(`import { Button } from '@ui/buttons/button'
const Late = lazy(() => import(\`../components/ui/words-and-labels/text\`))
jest.mock('../components/ui/words-and-labels/text')
jest.mock<typeof import('@/components/ui/words-and-labels/text')>('@/components/ui/words-and-labels/text')
const real = await vi.importActual('@/components/ui/words-and-labels/text')
const mock = jest.createMockFromModule('@/components/ui/words-and-labels/text')
const Later = import(/* webpackPrefetch: true */ '@/components/ui/words-and-labels/text')
`)
    expect(readAppFile('metro.config.cjs')).toContain(
      './components/ui/design/design.ts',
    )
    expect(readAppFile('app/help.mdx')).toContain('words-and-labels/text')
    expect(
      readAppFile('components/ui/words-and-labels/text.tsx'),
    ).toBe(`import { useDesign } from '../design/design-provider'
import { useFonts } from '../../../hooks'
import icon from '../text.png'
`)
    expect(stdout).not.toContain('by hand')
  })
}

function namesEveryBrokenLine() {
  const files = {
    ...APP_OF_VERSION_3,
    'tsconfig.json':
      '{ "compilerOptions": { "paths": { "@/*": ["./*"], "@button": ["./components/ui/button.tsx"] } } }',
    'app/index.tsx': `// Every button is one of ours.
import { Button } from '@button'
import { Text } from '../components/ui/text?raw'
`,
    'jest.json': '{ "setup": "./components/ui/design.ts" }',
  }

  openApp(files, function moves({ app, runCommand }) {
    const { status, stdout } = runCommand('move')

    expect(status).toBe(1)
    expect(stdout).toContain('your app is not ready yet')
    expect(stdout).toContain(`${join(app, 'app/index.tsx')}:3 `)
    expect(stdout).toContain(`${join(app, 'jest.json')}:1 `)
    expect(stdout).toContain(`${join(app, 'tsconfig.json')}:1 `)

    // It says so until they are corrected.
    expect(runCommand('move').status).toBe(1)
  })
}

// Where "Button" is another name than "button", these lines never worked.
function readsCapitalsLikeTheDisk() {
  const files = {
    ...APP_OF_VERSION_3,
    'app/index.tsx': "import { Text } from '@/Components/UI/text'\n",
    'components/ui/my-own-row.tsx': "import { Button } from './Button'\n",
  }

  openApp(files, function moves({ app, runCommand }) {
    const ignoresCapitals = existsSync(join(app, 'APP'))
    const { status, stdout } = runCommand('move')

    expect(status == 1).toBe(ignoresCapitals)

    for (const path of ['app/index.tsx', 'components/ui/my-own-row.tsx']) {
      expect(stdout.includes(`${join(app, path)}:1 `)).toBe(ignoresCapitals)
    }
  })
}

function pointsCalmlyAtWhatItDoesNotKnow() {
  const unknownImports = Array.from({ length: 12 }, function writeImport() {
    return "import { Button } from '~ui/button'"
  })
  const page = [
    'const Any = require(`../components/ui/$' + '{name}`)',
    "import.meta.glob('../components/ui/*.tsx')",
    ...unknownImports,
  ].join('\n')

  openApp(
    { ...APP_OF_VERSION_3, 'app/index.tsx': page },
    function moves({ app, runCommand }) {
      const { status, stdout } = runCommand('move')
      const [success, worthALook] = stdout.split('worth a look')
      const pageFile = join(app, 'app/index.tsx')

      expect(status).toBe(0)
      expect(stdout).not.toContain('not ready')
      expect(success).toContain('Your changes are still in the files.')
      expect(worthALook).toContain(`${pageFile}:1 `)
      expect(worthALook).toContain(`${pageFile}:10 `)
      expect(worthALook).not.toContain(`${pageFile}:11 `)
      expect(worthALook).toContain('and 4 more')
    },
  )
}

function staysSilentAboutOtherTexts() {
  const files = {
    ...APP_OF_VERSION_3,
    'package.json':
      '{ "name": "my-app", "dependencies": { "expo": "58.1.5", "@other/ui": "1.0.0" } }',
    'app/button.stories.tsx': `// See https://ui.shadcn.com/docs/components/ui/button
// import { Button } from '~ui/button'
/* It was in '../components/ui/*.tsx'
   and '~ui/button' until version 3. */
export default { title: 'UI/Button' }
const look = <View className="@container/card" />
const small = <View className="flex @md/text group/button" />
const button = require('@other/ui/button')
const address = 'https://touchmade.dev/ui/button'
`,
    'eslint.config.js':
      "module.exports = [{ ignores: ['components/ui/', './components/ui'] }]\n",
    'vitest.config.ts': "export default { exclude: ['./components/ui'] }\n",
    'package-lock.json': '{ "packages": { "./components/ui/button": {} } }',
    'pnpm-lock.yaml': "'@react-aria/button': 1.0.0\n",
    'README.md': 'Look at [the button](./components/ui/button.tsx).\n',
  }

  openApp(files, function moves({ runCommand }) {
    const { status, stdout } = runCommand('move')

    expect(status).toBe(0)
    expect(stdout).not.toContain('not ready')
    expect(stdout).not.toContain('worth a look')
    expect(stdout).toContain('start your app and run its type check')
    expect(runCommand('move').stdout).not.toContain('worth a look')
  })
}

// It read 5,000 files in 31 seconds once.
function isQuickInALargeApp() {
  const files = { ...APP_OF_VERSION_3 }
  const manyPaths = Array.from({ length: 300 }, function writePath(_, number) {
    return `const path${number} = '@/screens/folder/text-${number}'\n`
  }).join('')

  for (const number of Array.from({ length: 500 }).keys()) {
    files[`app/page-${number}.tsx`] = manyPaths
  }

  openApp(files, function moves({ runCommand }) {
    const start = performance.now()

    expect(runCommand('move').status).toBe(0)
    expect(performance.now() - start).toBeLessThan(4000)
  })
}

function followsAFolderWithCapitals() {
  const files = {
    'package.json': '{ "name": "my-app" }',
    'tsconfig.json': APP_OF_VERSION_3['tsconfig.json'],
    'Components/ui/button.tsx': "import { Text } from './text'\n",
    'Components/ui/text.tsx': "import { useDesign } from './design-provider'\n",
    'Components/ui/design-provider.tsx': 'export const design = {}\n',
    'app/index.tsx': "import { Button } from '@/Components/ui/button'\n",
  }

  openApp(files, function moves({ app, readAppFile, runCommand }) {
    expect(runCommand('move').status).toBe(0)
    expect(readAppFile('app/index.tsx')).toBe(
      "import { Button } from '@/Components/ui/buttons/button'\n",
    )
    expect(listFiles(app)).toContain('Components/ui/buttons/button.tsx')
  })
}

function movesFilesForOnePlatform() {
  const files = {
    ...APP_OF_VERSION_3,
    'components/ui/button.ios.tsx': "import { Text } from './text'\n",
    'components/ui/my-own-row.android.tsx': "import { Text } from './text'\n",
  }

  openApp(files, function moves({ app, readAppFile, runCommand }) {
    const { stdout } = runCommand('move')

    expect(readAppFile('components/ui/buttons/button.ios.tsx')).toBe(
      "import { Text } from '../words-and-labels/text'\n",
    )
    expect(existsSync(join(app, 'components/ui/button.ios.tsx'))).toBe(false)
    expect(stdout).toContain('Your own versions for one platform')
    expect(readAppFile('components/ui/my-own-row.android.tsx')).toContain(
      './words-and-labels/text',
    )
  })
}

// Version 3 had no gift-card.tsx.
function leavesAFileWithANewName() {
  const ownCard = "import { Text } from './text'\n// mine\n"
  const files = {
    ...APP_OF_VERSION_3,
    'components/ui/gift-card.tsx': ownCard,
  }

  openApp(files, function moves({ readAppFile, runCommand }) {
    runCommand('move')

    // The fixture has a node_modules folder, so add would install for real.
    const { stdout } = runCommand(
      'add',
      'gift-card',
      '--replace',
      '--no-install',
    )

    expect(stdout).toContain('Not from Touchmade, so they stay')
    expect(readAppFile('components/ui/gift-card.tsx')).toBe(
      "import { Text } from './words-and-labels/text'\n// mine\n",
    )
  })
}

function readsOtherAppsWithoutGit() {
  const files = { ...APP_WITH_SRC }

  delete files['.git/HEAD']
  files['package.json'] = '{ "workspaces": ["mobile", "desktop"] }'

  openApp(files, function moves({ app, runCommandIn }) {
    const { status, stdout } = runCommandIn('mobile/src', 'move')

    expect(status).toBe(1)
    expect(stdout).toContain(`${join(app, 'desktop/index.tsx')}:1 `)
  })
}

function neverFollowsALinkOutOfTheApp() {
  const files = {
    'shared/button.tsx': "import { Text } from './text'\n",
    'shared/text.tsx': 'export function Text() {}\n',
    'mobile/package.json': '{ "name": "mobile" }',
    'mobile/components/readme.txt': 'mine',
  }

  openApp(files, function moves({ app, runCommandIn }) {
    symlinkSync(join(app, 'shared'), join(app, 'mobile/components/ui'))

    const filesBefore = listFiles(app)

    for (const words of [
      ['move'],
      ['add', 'button'],
      ['add', 'button', '--beside'],
    ]) {
      const outcome = runCommandIn('mobile', ...words)

      expect(outcome.status).toBe(2)
      expect(outcome.stderr).toContain(join(app, 'shared'))
      expect(listFiles(app)).toEqual(filesBefore)
    }
  })
}

// A Mac finds "Button.tsx" when it is asked for "button.tsx".
function keepsAFileWithOtherCapitals() {
  const files = {
    'components/ui/Button.tsx': "import { Text } from './text'\n",
    'components/ui/text.tsx': "import { useDesign } from './design-provider'\n",
    'components/ui/design-provider.tsx': 'export const design = {}\n',
    'app/index.tsx': "import { Button } from '../components/ui/Button'\n",
  }

  openApp(files, function moves({ app, readAppFile, runCommand }) {
    runCommand('move')

    expect(readdirSync(join(app, 'components/ui')).toSorted()).toEqual([
      'Button.tsx',
      'design',
      'words-and-labels',
    ])
    expect(readAppFile('app/index.tsx')).toBe(files['app/index.tsx'])
    expect(readAppFile('components/ui/Button.tsx')).toBe(
      "import { Text } from './words-and-labels/text'\n",
    )
  })
}

function findsCopiesThatUseAShortcut() {
  const files = {
    'tsconfig.json': APP_OF_VERSION_3['tsconfig.json'],
    'components/ui/button.tsx':
      "import { useDesign } from '@/components/ui/design-provider'\n",
    'components/ui/design-provider.tsx': 'export const design = {}\n',
  }

  openApp(files, function adds({ app, readAppFile, runCommand }) {
    const outcome = runCommand('add', 'button')

    expect(outcome.status).toBe(2)
    expect(outcome.stderr).toContain(join(app, 'components/ui/button.tsx'))
    expect(outcome.stderr).toContain('npx touchmade move')

    runCommand('move')

    expect(readAppFile('components/ui/buttons/button.tsx')).toBe(
      "import { useDesign } from '@/components/ui/design/design-provider'\n",
    )
  })
}

function neverMakesASecondCopy() {
  openApp(APP_WITH_SRC, function runsInTheRoot({ app, runCommandIn }) {
    const placeOfCopies = join(app, 'mobile/src/components/ui')

    for (const words of [
      ['add', 'button'],
      ['add', '--kit', kitWithAButton],
    ]) {
      const tooEarly = runCommandIn('mobile', ...words)

      expect(tooEarly.status).toBe(2)
      expect(tooEarly.stderr).toContain(join(placeOfCopies, 'button.tsx'))
      expect(existsSync(join(app, 'mobile/kit'))).toBe(false)
    }

    runCommandIn('mobile', 'move')
    expect(existsSync(join(placeOfCopies, 'buttons/button.tsx'))).toBe(true)

    for (const words of [
      ['add', 'card'],
      ['add', 'card', '--beside'],
      ['add', '--kit', kitWithAButton],
      ['add', '--kit', kitWithAButton, '--beside'],
    ]) {
      expect(runCommandIn('mobile', ...words).status).toBe(0)
      expect(existsSync(join(app, 'mobile/components'))).toBe(false)
    }

    expect(existsSync(join(placeOfCopies, 'layout/card.tsx'))).toBe(true)
  })
}

function connectsAKitToTheCopies() {
  openApp(APP_WITH_SRC, function addsAKit({ readAppFile, runCommandIn }) {
    runCommandIn('mobile/src', 'move')
    runCommandIn('mobile', 'add', '--kit', kitWithAButton)

    expect(readAppFile('mobile/kit/pieces/button.tsx')).toContain(
      "from '../../src/components/ui/buttons/button'",
    )

    // The design is still what the command wrote, so a second kit can change it.
    const again = runCommandIn('mobile', 'add', '--kit', roundKitWithAButton)

    expect(again.stdout).toContain('Your app keeps its colors')
  })
}

function asksWhichOfTwoPlaces() {
  const files = {
    ...APP_OF_VERSION_3,
    'one/components/ui/design-provider.tsx': 'export const design = {}\n',
    'two/components/ui/design-provider.tsx': 'export const design = {}\n',
    'code/readme.txt': 'mine',
  }

  openApp(files, function adds({ app, runCommandIn }) {
    const filesBefore = listFiles(app)
    const outcome = runCommandIn('code', 'add', 'button')

    expect(outcome.status).toBe(2)
    expect(outcome.stderr).toContain(join(app, 'one/components/ui'))
    expect(outcome.stderr).toContain(join(app, 'two/components/ui'))
    expect(listFiles(app)).toEqual(filesBefore)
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

describe('a move that was interrupted', function describeInterruption() {
  test(
    'changes nothing when a file is locked, and names it',
    changesNothingItCanNotFinish,
  )
  test(
    'is finished by a second one, wherever it stopped',
    // It runs the command once for every step.
    { timeout: 30_000 },
    finishesAfterEveryStep,
    30000,
  )
})

describe('what a move touches', function describeReach() {
  test('leaves another app in the same folder alone', leavesAnotherAppAlone)
  test('corrects the whole app, also from src', correctsTheWholeAppFromSrc)
  test('corrects every import it can follow', correctsEveryWayToImport)
  test('names every line that is broken', namesEveryBrokenLine)
  test('reads capitals like the disk does', readsCapitalsLikeTheDisk)
  test(
    'points calmly at what it does not know',
    pointsCalmlyAtWhatItDoesNotKnow,
  )
  test('stays silent about other texts', staysSilentAboutOtherTexts)
  test('is quick in a large app', isQuickInALargeApp)
  test('follows a folder with capitals', followsAFolderWithCapitals)
  test('moves your file for one platform along', movesFilesForOnePlatform)
  test('leaves a file whose name is new in version 4', leavesAFileWithANewName)
  test('reads the other apps of a workspace', readsOtherAppsWithoutGit)
  test('stops at a link to another folder', neverFollowsALinkOutOfTheApp)
  test('keeps your file with other capitals', keepsAFileWithOtherCapitals)
})

describe('adding to an app that has copies', function describeSecondCopies() {
  test(
    'finds files that import through a shortcut',
    findsCopiesThatUseAShortcut,
  )
  test('uses them, wherever in the app it runs', neverMakesASecondCopy)
  test('connects a kit to the copies in src', connectsAKitToTheCopies)
  test('asks when they lie in two places', asksWhichOfTwoPlaces)
})
