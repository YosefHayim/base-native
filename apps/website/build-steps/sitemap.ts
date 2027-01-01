import { execFileSync } from 'node:child_process'
import { writeFile } from 'node:fs/promises'
import { relative } from 'node:path'
import { fileURLToPath } from 'node:url'

import { pickComponentFile } from '../../../packages/ui/command/component-files.ts'
import { siteUrl } from '../src/docs/shell/docs-urls.ts'
import { listPagesForSearch } from './built-pages.ts'
import { COMMIT_MARK, readChangeDays } from './change-days.ts'
import { builtFolder } from './open-built-site.ts'
import { findWordFile } from './word-files.ts'

const repositoryFolder = fileURLToPath(new URL('../../../', import.meta.url))

function askGit(words: string[]) {
  return execFileSync('git', words, {
    cwd: repositoryFolder,
    encoding: 'utf8',
    maxBuffer: 100_000_000,
  })
}

function askForChangeDays() {
  const isShallow = askGit(['rev-parse', '--is-shallow-repository']).trim()

  // Without the whole history every file seems to have changed today.
  if (isShallow == 'true') {
    return new Map<string, string>()
  }

  const history = askGit([
    'log',
    '--name-status',
    '--find-renames',
    // Git stops looking for renamed files in a commit with more files than this.
    '-l5000',
    `--format=${COMMIT_MARK}%cs`,
    '--',
    'packages/ui/src',
    // Git sees a file that moved only when it may look at both places. In one
    // folder alone, all words would seem to be new on the day they moved there.
    'apps',
  ])

  return readChangeDays(history)
}

function findKitPath(name: string) {
  const file = pickComponentFile(name, `${repositoryFolder}packages/ui/src`)

  if (file == null) {
    return null
  }

  return relative(repositoryFolder, file)
}

// Only a component has files of its own: its code and its words. The other pages
// are put together from many files, so they get no day at all.
function findLastChange(address: string, changeDays: Map<string, string>) {
  if (address.startsWith('/components/') == false) {
    return undefined
  }

  const name = address.replace('/components/', '')
  const kitPath = findKitPath(name)

  const wordsPath = relative(repositoryFolder, findWordFile(name))
  const ownDays = [changeDays.get(wordsPath)]

  if (kitPath != null) {
    ownDays.push(changeDays.get(kitPath))
  }

  const knownDays = ownDays.filter(function isKnown(day) {
    return day != null
  })

  return knownDays.sort().at(-1)
}

export async function saveSitemap() {
  const pages = await listPagesForSearch()
  const changeDays = askForChangeDays()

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
