import { execFileSync } from 'node:child_process'
import { writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'

import { siteUrl } from '../src/docs/docs-urls.ts'
import { listPagesForSearch } from './built-pages.mjs'
import { builtFolder } from './open-built-site.mjs'

const repositoryFolder = fileURLToPath(new URL('../../..', import.meta.url))
const COMMIT_MARK = 'commit '

function askGit(words) {
  return execFileSync('git', words, {
    cwd: repositoryFolder,
    encoding: 'utf8',
    maxBuffer: 100_000_000,
  })
}

// The day each file last changed, by the name of the file.
function readChangeDays() {
  const changeDays = new Map()
  const isShallow = askGit(['rev-parse', '--is-shallow-repository']).trim()

  // Without the whole history every file seems to have changed today.
  if (isShallow == 'true') {
    return changeDays
  }

  const history = askGit([
    'log',
    '--name-only',
    `--format=${COMMIT_MARK}%cs`,
    '--',
    'packages/ui/src',
    'apps/preview/src/copy',
    'apps/preview/src/pages',
  ])
  let day = ''

  // The newest commit comes first, so the first day of a file is its last change.
  for (const line of history.split('\n')) {
    if (line.startsWith(COMMIT_MARK)) {
      day = line.replace(COMMIT_MARK, '')
    } else if (changeDays.has(line) == false) {
      changeDays.set(line, day)
    }
  }

  return changeDays
}

// Only a component has files of its own: its code, its words and its page. The
// other pages are put together from many files, so they get no day at all.
function findLastChange(address, changeDays) {
  if (address.startsWith('/components/') == false) {
    return undefined
  }

  const name = address.replace('/components/', '')

  const ownDays = [
    changeDays.get(`packages/ui/src/${name}.tsx`),
    changeDays.get(`apps/preview/src/copy/${name}.json`),
    changeDays.get(`apps/preview/src/pages/${name}-page.tsx`),
  ]

  const knownDays = ownDays.filter(function isKnown(day) {
    return day != null
  })

  return knownDays.sort().at(-1)
}

export async function saveSitemap() {
  const pages = await listPagesForSearch()
  const changeDays = readChangeDays()

  const entries = pages.map(function writeEntry({ address }) {
    const lastChange = findLastChange(address, changeDays)

    if (lastChange == null) {
      return `  <url><loc>${siteUrl}${address}</loc></url>`
    }

    return `  <url><loc>${siteUrl}${address}</loc><lastmod>${lastChange}</lastmod></url>`
  })

  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries.join('\n')}
</urlset>
`

  await writeFile(`${builtFolder}/sitemap.xml`, sitemap)
}
