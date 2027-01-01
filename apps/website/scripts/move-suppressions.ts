// eslint-suppressions.json names old mistakes by the path of their file, so a
// moved file counts as new. Run `pnpm lint:eslint:moved` after a move: it gives
// every moved file the old mistakes it had, and no new ones.
import { execFileSync } from 'node:child_process'
import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath, URL } from 'node:url'

const repositoryFolder = fileURLToPath(new URL('../../../', import.meta.url))
const listFile = `${repositoryFolder}eslint-suppressions.json`

// One line for each moved file, such as "R100<tab>old path<tab>new path". "-l0"
// sets no limit on how many moved files git looks for.
const movedLines = execFileSync(
  'git',
  [
    'diff',
    '--name-status',
    '--find-renames',
    '-l0',
    '--diff-filter=R',
    '--merge-base',
    'origin/main',
  ],
  { cwd: repositoryFolder, encoding: 'utf8' },
).split('\n')

const listedBefore: Record<string, unknown> = JSON.parse(
  readFileSync(listFile, 'utf8'),
)
const listedAfter = { ...listedBefore }

for (const line of movedLines) {
  const [, oldPath = '', newPath = ''] = line.split('\t')

  if (oldPath in listedBefore) {
    listedAfter[newPath] = listedBefore[oldPath]
  }
}

// ESLint removes the old paths and sorts the file, right after this script.
writeFileSync(listFile, JSON.stringify(listedAfter, null, 2))
