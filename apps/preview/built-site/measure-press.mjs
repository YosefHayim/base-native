import { Worker } from 'node:worker_threads'
import { openBuiltSite } from './open-built-site.mjs'

const busyWorkers = Number(process.env.BUSY)

for (let order = 0; order < busyWorkers; order += 1) {
  new Worker('while (true) {}', { eval: true })
}

const site = await openBuiltSite()

for (const wait of [3000, 1500, 700, 300, 0, 3000]) {
  const page = await site.browser.newPage({
    viewport: { width: 390, height: 844 },
  })
  const news = []
  const start = Date.now()

  function note(text) {
    news.push(`${Date.now() - start} ${text}`)
  }

  page.on('console', (message) => note(`console ${message.text().slice(0, 300)}`))
  page.on('pageerror', (error) => note(`error ${error.message.slice(0, 300)}`))
  page.on('request', (request) => {
    if (request.url().includes('slider') || request.resourceType() == 'document') {
      note(`asks ${request.url().slice(-60)}`)
    }
  })
  page.on('requestfinished', (request) => {
    if (request.url().includes('slider')) {
      note(`has ${request.url().slice(-60)}`)
    }
  })
  await page.goto(`${site.address}/components/button`)
  note('loaded')
  await page.waitForTimeout(wait)
  note(
    await page.evaluate(() => {
      const link = document.querySelector('a[href="/components/slider"]')
      const isAwake = Object.keys(link).some((name) => name.startsWith('__react'))
      const place = link.closest('[id]')?.id

      window.wasPressed = true
      link.click()

      return `pressed, awake ${isAwake}, in ${place}, links ${document.querySelectorAll('a[href="/components/slider"]').length}`
    }),
  )

  let last = ''

  while (Date.now() - start < wait + 14000) {
    const state = await page
      .evaluate(() =>
        JSON.stringify({
          path: location.pathname,
          same: window.wasPressed == true,
          moment: document.getElementById('page-turn')?.dataset.moment,
          titles: [...document.querySelectorAll('#stage-title')].map(
            (title) =>
              `${title.closest('#docs-scroller') ? 'live' : 'picture'} ${title.innerText}`,
          ),
          scrollers: document.querySelectorAll('#docs-scroller').length,
        }),
      )
      .catch((error) => error.message.slice(0, 80))

    if (state != last) {
      note(state)
      last = state
    }

    await page.waitForTimeout(100)
  }

  console.log(`\n== waits ${wait}, busy ${busyWorkers}\n${news.join('\n')}`)
  await page.close()
}

process.exit(0)
