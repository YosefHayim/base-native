import { copyFile, readFile, writeFile } from 'node:fs/promises'

import { listBuiltPages, NOINDEX_TAG } from './built-pages.mjs'
import { builtFolder } from './open-built-site.mjs'
import { saveSitemap } from './sitemap.mjs'

// The room for the pictures, the page behind the link in an email, the page
// after a purchase and the page for a wrong address. robots.txt must not block
// them, or no search engine would ever read the tag.
async function keepWindowsOutOfSearch() {
  const builtPages = await listBuiltPages()

  const windowPages = builtPages.filter(function isWindow({ address }) {
    return (
      address == '/link-picture' ||
      address == '/waiting-list' ||
      address == '/thank-you' ||
      address == '/+not-found'
    )
  })

  for (const { fileName } of windowPages) {
    const html = await readFile(`${builtFolder}/${fileName}`, 'utf8')
    const hiddenHtml = html.replace('<head>', `<head>${NOINDEX_TAG}`)

    await writeFile(`${builtFolder}/${fileName}`, hiddenHtml)
  }
}

// Cloudflare delivers the pages and replaces every email address in them with
// "[email protected]" until a script runs, also inside a code sample. Whoever
// reads without scripts would copy that. Between these two comments it changes
// nothing. They stand around the body, where React never looks.
// https://developers.cloudflare.com/waf/tools/scrape-shield/email-address-obfuscation/
async function keepEmailsReadable() {
  const builtPages = await listBuiltPages()

  for (const { fileName } of builtPages) {
    const html = await readFile(`${builtFolder}/${fileName}`, 'utf8')

    const readableHtml = html
      .replace('</head>', '</head><!--email_off-->')
      .replace('</html>', '<!--/email_off--></html>')

    await writeFile(`${builtFolder}/${fileName}`, readableHtml)
  }
}

export async function addRedirectsAndSearchTags() {
  await keepWindowsOutOfSearch()
  await keepEmailsReadable()

  // Without this file GitHub Pages sends a visitor of /components on to
  // /components/, which isn't the main address of the page.
  await copyFile(
    `${builtFolder}/components/index.html`,
    `${builtFolder}/components.html`,
  )

  // The file a host shows for an address that isn't there.
  await copyFile(`${builtFolder}/+not-found.html`, `${builtFolder}/404.html`)
  await saveSitemap()
}
