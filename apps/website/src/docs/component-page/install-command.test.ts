import { expect, test } from 'vitest'

import { type PackageManager, writeInstallCommand } from './install-command'

interface InstallCommandCase {
  packageManager: PackageManager
  command: string
}

const cases: InstallCommandCase[] = [
  { packageManager: 'npm', command: 'npx touchmade add button' },
  { packageManager: 'pnpm', command: 'pnpm dlx touchmade add button' },
  { packageManager: 'yarn', command: 'yarn dlx touchmade add button' },
  { packageManager: 'bun', command: 'bunx touchmade add button' },
]

test.each(cases)(
  'adds a control with $packageManager',
  function addsAControl({ packageManager, command }) {
    const written = writeInstallCommand(
      'npx touchmade add button',
      packageManager,
    )

    expect(written).toBe(command)
  },
)
