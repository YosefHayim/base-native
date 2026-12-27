import { afterAll, beforeAll, describe, expect, test } from 'vitest'

import { openBuiltSite } from './open-built-site.mjs'

const movedPages = [
  { oldName: 'sonner', newName: 'toast', title: 'Toast' },
  { oldName: 'bottom-sheet', newName: 'sheet', title: 'Sheet' },
  { oldName: 'drawer', newName: 'sheet', title: 'Sheet' },
]

let site

async function openSite() {
  site = await openBuiltSite()
}

async function closeSite() {
  await site.close()
}

function describeOldAddresses() {
  beforeAll(openSite)
  afterAll(closeSite)

  test.each(movedPages)(
    '$oldName opens the page of $newName',
    async function opensTheNewPage({ oldName, newName, title }) {
      const page = await site.browser.newPage()
      const pages = `${site.address}/components`

      await page.goto(`${pages}/${oldName}`)
      await page.waitForURL(`${pages}/${newName}`)

      const heading = page.getByRole('heading', { level: 1, name: title })
      await heading.waitFor()

      expect(await heading.innerText()).toBe(title)
    },
    30000,
  )
}

describe('old addresses in the built site', describeOldAddresses)
