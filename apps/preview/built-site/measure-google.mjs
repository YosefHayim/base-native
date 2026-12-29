import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { chromium } from 'playwright'
import { openBuiltSite } from './open-built-site.mjs'

for (const name of ['main', '725-ready-on-a-slow-phone']) {
  const site = await openBuiltSite(`${process.env.GITHUB_WORKSPACE}/${name}`, { isPacked: true })

  await site.browser.close()

  for (const path of ['/', '/components/button', '/components/cart-screen', '/design']) {
    const scores = []

    for (let run = 0; run < 2; run += 1) {
      const { spawn } = await import('node:child_process')

      await new Promise((resolve) => {
        spawn('npx', ['--yes', 'lighthouse', `${site.address}${path}`, '--only-categories=performance', '--output=json', '--output-path=/tmp/out.json', '--quiet', '--chrome-flags=--headless --no-sandbox'], {
          env: { ...process.env, CHROME_PATH: chromium.executablePath() }, stdio: 'inherit',
        }).on('exit', resolve)
      })
      const { categories, audits } = JSON.parse(readFileSync('/tmp/out.json', 'utf8'))
      const read = (id) => Math.round(audits[id]?.numericValue ?? -1)

      scores.push(`${Math.round(categories.performance.score * 100)} (FCP ${read('first-contentful-paint')}, LCP ${read('largest-contentful-paint')}, TBT ${read('total-blocking-time')}, CLS ${audits['cumulative-layout-shift']?.displayValue}, SI ${read('speed-index')}, TTI ${read('interactive')}, KB ${Math.round(read('total-byte-weight') / 1024)})`)
    }
    console.log(`GOOGLE ${name} ${path}: ${scores.join(' | ')}`)
  }
}
process.exit(0)
