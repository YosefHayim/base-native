export const packageManagers = ['npm', 'pnpm', 'yarn', 'bun'] as const

export type PackageManager = (typeof packageManagers)[number]

const runners: Record<PackageManager, string> = {
  npm: 'npx',
  pnpm: 'pnpm dlx',
  yarn: 'yarn dlx',
  bun: 'bunx',
}

export function writeInstallCommand(
  npmCommand: string,
  packageManager: PackageManager,
): string {
  return npmCommand.replaceAll('npx', runners[packageManager])
}
