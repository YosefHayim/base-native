import { expect, test } from 'vitest'

import { type PackageManager, writeInstallCommand } from './install-command'

interface InstallCommandCase {
  packageManager: PackageManager
  command: string
}

const cases: InstallCommandCase[] = [
  { packageManager: 'npm', command: 'npx base-native add button' },
  { packageManager: 'pnpm', command: 'pnpm dlx base-native add button' },
  { packageManager: 'yarn', command: 'yarn dlx base-native add button' },
  { packageManager: 'bun', command: 'bunx base-native add button' },
]

test.each(cases)(
  'adds a control with $packageManager',
  function addsAControl({ packageManager, command }) {
    const written = writeInstallCommand(
      'npx base-native add button',
      packageManager,
    )

    expect(written).toBe(command)
  },
)
