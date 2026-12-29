import { afterAll, beforeAll, describe, expect, test } from 'vitest'

import { openBuiltSite } from './open-built-site.mjs'

const movedPages = [
  { oldName: 'sonner', newName: 'toast', title: 'Toast' },
  { oldName: 'bottom-sheet', newName: 'sheet', title: 'Sheet' },
  { oldName: 'drawer', newName: 'sheet', title: 'Sheet' },
  {
    oldName: 'card-header',
    newName: 'profile-header',
    title: 'Profile header',
  },
  { oldName: 'badge-group', newName: 'badge-link', title: 'Badge link' },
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

  test('a sent link to the Theme page opens Design with its settings', async function keepsSettings() {
    const page = await site.browser.newPage()
    const settings = '?brand=b4532a&corners=round'

    await page.goto(`${site.address}/theme${settings}`)
    await page.waitForURL(`${site.address}/design${settings}`)

    const chosenCorners = page.getByRole('button', {
      name: 'Round',
      pressed: true,
    })
    await chosenCorners.waitFor()

    expect(await chosenCorners.isVisible()).toBe(true)
  }, 30000)
}

describe('old addresses in the built site', describeOldAddresses)
