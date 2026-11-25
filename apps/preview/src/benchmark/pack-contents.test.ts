import { execFileSync } from 'node:child_process'
import { existsSync, unlinkSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, test } from 'vitest'

const benchmarkDirectory = dirname(fileURLToPath(import.meta.url))
const uiDirectory = join(benchmarkDirectory, '../../../../packages/ui')

interface PackedFile {
  path: string
}

interface PackedEntry {
  files?: PackedFile[]
}

function readPackedText() {
  try {
    return execFileSync('npm', ['pack', '--dry-run', '--json'], {
      cwd: uiDirectory,
      encoding: 'utf8',
    })
  } finally {
    const tarballPath = join(uiDirectory, 'base-native-1.0.0.tgz')
    const hasTarball = existsSync(tarballPath)

    if (hasTarball) {
      unlinkSync(tarballPath)
    }
  }
}

function readPackedFiles(packedText: string) {
  const packed = JSON.parse(packedText) as Record<string, PackedEntry>
  const packedNames = Object.keys(packed)
  const firstName = packedNames[0]
  const isMissing = firstName == null

  if (isMissing) {
    return []
  }

  const entry = packed[firstName]

  return entry?.files ?? []
}

function isBenchmarkPath(packedFile: PackedFile) {
  const isBenchmark = packedFile.path.includes('benchmark')

  if (isBenchmark) {
    return true
  }

  return packedFile.path.includes('frame-report')
}

function publishedListOmitsBenchmark() {
  const packedText = readPackedText()

  const packedFiles = readPackedFiles(packedText)
  const benchmarkFiles = packedFiles.filter(isBenchmarkPath)

  expect(benchmarkFiles).toEqual([])
}

function describePublishedFileList() {
  test('has no benchmark path', publishedListOmitsBenchmark)
}

describe('published file list', describePublishedFileList)
