import { readdir, readFile } from 'node:fs/promises'

import { siteUrl } from '../src/docs/shell/docs-urls.ts'
import { builtFolder } from './open-built-site.ts'

export const NOINDEX_TAG = '<meta name="robots" content="noindex">'

// The address at which GitHub Pages shows a file. components/index.html stands
// at /components/ with a slash, components.html at /components.
function nameAddress(fileName: string) {
  const path = `/${fileName.replace('.html', '')}`

  if (path.endsWith('/index')) {
    return path.replace('/index', '/')
  }

  return path
}

export async function listBuiltPages() {
  const fileNames = await readdir(builtFolder, { recursive: true })

  const pageFiles = fileNames.filter(function isPage(fileName) {
    return fileName.endsWith('.html')
  })

  return pageFiles.sort().map(function describePage(fileName) {
    return { fileName, address: nameAddress(fileName) }
  })
}

// A page is for search engines when it names itself as its main address. An old
// address names the new one, and a preview window names none.
export async function listPagesForSearch() {
  const builtPages = await listBuiltPages()
  const pagesForSearch = []

  for (const page of builtPages) {
    const html = await readFile(`${builtFolder}/${page.fileName}`, 'utf8')
    const ownAddress = `rel="canonical" href="${siteUrl}${page.address}"`

    if (html.includes(ownAddress)) {
      pagesForSearch.push(page)
    }
  }

  return pagesForSearch
}
