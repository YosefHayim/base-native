import { basename } from 'node:path'
import { BaseSequencer } from 'vitest/node'

// Measured on GitHub's computers on 29 December 2026. They only decide which
// files run together, so an old number makes a part slower and never leaves a
// test out.
const SECONDS_OF_SLOW_FILES = {
  'shared-links.test.mjs': 88,
  'visitor-changes-answer.test.mjs': 86,
  'front-page-forward.test.mjs': 82,
  'search-engines.test.mjs': 77,
  'first-moment.test.mjs': 75,
  'visitor-counting.test.mjs': 73,
  'pricing.test.mjs': 68,
  'visitor-failed-count.test.mjs': 61,
  'visitor-consent.test.mjs': 60,
  'front-page.test.mjs': 55,
  'visitor-question-look.test.mjs': 50,
  'list-signs.test.mjs': 49,
  'page-weight.test.mjs': 31,
  'late-card-pictures.test.mjs': 30,
  'list-preview.test.mjs': 29,
  'front-page-scripts.test.mjs': 28,
  'slow-phone.test.mjs': 28,
}
const SECONDS_OF_QUICK_FILE = 10

function readSeconds(filePath) {
  return SECONDS_OF_SLOW_FILES[basename(filePath)] ?? SECONDS_OF_QUICK_FILE
}

// The slowest file goes first, and each one goes to the part with the least work.
export function splitEvenly(filePaths, partCount) {
  const parts = Array.from({ length: partCount }, function openPart() {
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

    emptiestPart.filePaths.push(filePath)
    emptiestPart.seconds += readSeconds(filePath)
  }

  return parts.map(function listFiles(part) {
    return part.filePaths
  })
}

// Vitest itself only gives every part the same number of files, slow or not.
export class EvenPartsSequencer extends BaseSequencer {
  async shard(files) {
    const { index, count } = this.ctx.config.shard
    const filePaths = files.map(function readPath(file) {
      return file.moduleId
    })
    const ownFilePaths = splitEvenly(filePaths, count)[index - 1]

    return files.filter(function isInOwnPart(file) {
      return ownFilePaths.includes(file.moduleId)
    })
  }
}
