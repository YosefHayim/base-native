import { copyFile, writeFile } from 'node:fs/promises'

import { siteUrl } from '../src/docs/docs-urls.ts'
import { builtFolder } from './open-built-site.mjs'

// GitHub Pages can't send a redirect, so each old address is a page that moves
// on at once. The script also keeps the settings of a link somebody sent.
const MOVED_ADDRESSES = [
  { file: 'components/sonner', to: '/components/toast' },
  { file: 'components/bottom-sheet', to: '/components/sheet' },
  { file: 'components/drawer', to: '/components/sheet' },
  { file: 'components/sortable-table', to: '/components/data-table' },
  { file: 'theme', to: '/design' },
]

function writeMovedPage(to) {
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <title>This page moved | Touchmade</title>
    <link rel="canonical" href="${siteUrl}${to}">
    <script>location.replace('${to}' + location.search + location.hash)</script>
    <meta http-equiv="refresh" content="0; url=${to}">
  </head>
  <body>
    <a href="${to}">This page moved. Go on.</a>
  </body>
</html>
`
}

export async function finishPages() {
  for (const { file, to } of MOVED_ADDRESSES) {
    await writeFile(`${builtFolder}/${file}.html`, writeMovedPage(to))
  }

  // The file a host shows for an address that isn't there.
  await copyFile(`${builtFolder}/+not-found.html`, `${builtFolder}/404.html`)
}
