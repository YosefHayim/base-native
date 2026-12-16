import { execFileSync } from 'node:child_process'
import {
  mkdtempSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, test } from 'vitest'

import {
  copyComponentFiles,
  listComponentFiles,
  pickComponentFile,
} from './add-component.mjs'

const sourceDirectory = fileURLToPath(new URL('.', import.meta.url))

function rejectsAPath() {
  const picked = pickComponentFile('../theme', sourceDirectory)

  expect(picked).toBeNull()
}

function rejectsAnUnknownName() {
  const picked = pickComponentFile('not-a-real-control', sourceDirectory)

  expect(picked).toBeNull()
}

function findsTheButtonFile() {
  const picked = pickComponentFile('button', sourceDirectory)

  expect(picked).toContain('button.tsx')
}

function listsTheButtonAndItsLocalImports() {
  const files = listComponentFiles(sourceDirectory, 'button')
  const isMissing = files == null

  expect(isMissing).toBe(false)

  if (isMissing) {
    return
  }

  function pickName(filePath) {
    const parts = filePath.split('/')

    return parts.at(-1)
  }

  const names = files.map(pickName)

  expect(names).toContain('button.tsx')
  expect(names).toContain('theme.ts')
  expect(names).toContain('entrance.tsx')
}

function copiesTheButtonIntoTheDestination() {
  const destinationDirectory = mkdtempSync(join(tmpdir(), 'base-native-add-'))

  try {
    const written = copyComponentFiles({
      sourceDirectory,
      name: 'button',
      destinationDirectory,
    })
    const isMissing = written == null

    expect(isMissing).toBe(false)

    const buttonCopy = readFileSync(
      join(destinationDirectory, 'button.tsx'),
      'utf8',
    )

    expect(buttonCopy).toContain('export function Button')
  } finally {
    rmSync(destinationDirectory, { recursive: true })
  }
}

describe('pickComponentFile', function describePickComponentFile() {
  test('rejects a path', rejectsAPath)
  test('rejects an unknown name', rejectsAnUnknownName)
  test('finds the button file', findsTheButtonFile)
})

describe('listComponentFiles', function describeListComponentFiles() {
  test(
    'lists the button and its local imports',
    listsTheButtonAndItsLocalImports,
  )
})

function copiesTheButtonAgainWhenTheCopyMatches() {
  const destinationDirectory = mkdtempSync(join(tmpdir(), 'base-native-add-'))

  try {
    copyComponentFiles({
      sourceDirectory,
      name: 'button',
      destinationDirectory,
    })

    const writtenAgain = copyComponentFiles({
      sourceDirectory,
      name: 'button',
      destinationDirectory,
    })

    expect(writtenAgain).toEqual([])
  } finally {
    rmSync(destinationDirectory, { recursive: true })
  }
}

function refusesAChangedCopy() {
  const destinationDirectory = mkdtempSync(join(tmpdir(), 'base-native-add-'))

  try {
    copyComponentFiles({
      sourceDirectory,
      name: 'button',
      destinationDirectory,
    })

    const buttonCopy = join(destinationDirectory, 'button.tsx')
    const current = readFileSync(buttonCopy, 'utf8')

    writeFileSync(buttonCopy, `${current}\n`)

    expect(function copyChangedButton() {
      copyComponentFiles({
        sourceDirectory,
        name: 'button',
        destinationDirectory,
      })
    }).toThrow('button.tsx is already in the destination')
  } finally {
    rmSync(destinationDirectory, { recursive: true })
  }
}

describe('copyComponentFiles', function describeCopyComponentFiles() {
  test(
    'copies the button into the destination',
    copiesTheButtonIntoTheDestination,
  )
  test(
    'copies the button again when the copy matches',
    copiesTheButtonAgainWhenTheCopyMatches,
  )
  test('refuses a changed copy', refusesAChangedCopy)
})

function runsTheCliThroughASymlink() {
  const root = mkdtempSync(join(tmpdir(), 'base-native-cli-'))
  const cliPath = join(sourceDirectory, 'add-component.mjs')
  const linkPath = join(root, 'base-native')

  try {
    symlinkSync(cliPath, linkPath)

    execFileSync(process.execPath, [linkPath, 'add', 'button'], { cwd: root })

    const buttonCopy = readFileSync(
      join(root, 'components', 'ui', 'button.tsx'),
      'utf8',
    )

    expect(buttonCopy).toContain('export function Button')
  } finally {
    rmSync(root, { recursive: true })
  }
}

describe('CLI', function describeCli() {
  test('runs through an npm-style symlink', runsTheCliThroughASymlink)
})
