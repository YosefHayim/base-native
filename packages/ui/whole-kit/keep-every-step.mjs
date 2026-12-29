// Loaded before the move command in its test. It copies the whole app after every
// change on the disk, so that each copy is an app whose move was interrupted there.
import fileSystem from 'node:fs'
import { syncBuiltinESMExports } from 'node:module'
import { join } from 'node:path'

const { cpSync, readdirSync } = fileSystem
const stepsFolder = process.env.stepsFolder

for (const name of [
  'copyFileSync',
  'mkdirSync',
  'renameSync',
  'rmSync',
  'unlinkSync',
  'writeFileSync',
]) {
  const change = fileSystem[name]

  fileSystem[name] = function changeAndKeep(...details) {
    const outcome = change(...details)
    const step = String(readdirSync(stepsFolder).length)

    // The copy itself makes folders, and those are no steps.
    fileSystem[name] = change
    cpSync(process.cwd(), join(stepsFolder, step), { recursive: true })
    fileSystem[name] = changeAndKeep

    return outcome
  }
}

syncBuiltinESMExports()
