import { basename } from 'node:path'
import type { TestSpecification } from 'vitest/node'
import { BaseSequencer } from 'vitest/node'

interface Part {
  seconds: number
  filePaths: string[]
}

// Measured on GitHub's computers on 29 December 2026. They only decide which
// files run together, so an old number makes a part slower and never leaves a
// test out.
const SECONDS_OF_SLOW_FILES: Record<string, number> = {
  'shared-links.test.ts': 88,
  'visitor-changes-answer.test.ts': 86,
  'search-engines.test.ts': 77,
  'first-moment.test.ts': 75,
  'visitor-counting.test.ts': 73,
  'pricing.test.ts': 68,
  'visitor-failed-count.test.ts': 61,
  'visitor-consent.test.ts': 60,
  'visitor-question-look.test.ts': 50,
  'list-signs.test.ts': 49,
  'page-weight.test.ts': 31,
  'late-card-pictures.test.ts': 30,
  'list-preview.test.ts': 29,
  'slow-phone.test.ts': 28,
}
const SECONDS_OF_QUICK_FILE = 10

function readSeconds(filePath: string) {
  return SECONDS_OF_SLOW_FILES[basename(filePath)] ?? SECONDS_OF_QUICK_FILE
}

// The slowest file goes first, and each one goes to the part with the least work.
export function splitEvenly(filePaths: string[], partCount: number) {
  const parts = Array.from({ length: partCount }, function openPart(): Part {
    return { seconds: 0, filePaths: [] }
  })

  // Every computer has to find the same order, so the name decides a tie.
  const slowestFirst = filePaths.toSorted(function compareFiles(first, second) {
    const difference = readSeconds(second) - readSeconds(first)

    if (difference != 0) {
      return difference
    }

    return basename(first).localeCompare(basename(second))
  })

  for (const filePath of slowestFirst) {
    const leastSeconds = Math.min(
      ...parts.map(function readWork(part) {
        return part.seconds
      }),
    )
    const emptiestPart = parts.find(function hasLeastWork(part) {
      return part.seconds == leastSeconds
    })

    if (emptiestPart == undefined) {
      throw new Error('A file needs at least one part to run in')
    }

    emptiestPart.filePaths.push(filePath)
    emptiestPart.seconds += readSeconds(filePath)
  }

  return parts.map(function listFiles(part) {
    return part.filePaths
  })
}

// Vitest itself only gives every part the same number of files, slow or not.
export class EvenPartsSequencer extends BaseSequencer {
  override async shard(files: TestSpecification[]) {
    const shard = this.ctx.config.shard

    if (shard == undefined) {
      throw new Error('Files are only split when the run asks for one part')
    }

    const { index, count } = shard
    const filePaths = files.map(function readPath(file) {
      return file.moduleId
    })
    const ownFilePaths = splitEvenly(filePaths, count)[index - 1]

    if (ownFilePaths == undefined) {
      throw new Error(`There is no part ${index} of ${count}`)
    }

    return files.filter(function isInOwnPart(file) {
      return ownFilePaths.includes(file.moduleId)
    })
  }
}
