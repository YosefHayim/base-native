import { afterAll, beforeAll, expect, test } from 'vitest'
import { openBuiltSite } from './open-built-site.mjs'

let site
beforeAll(async () => { site = await openBuiltSite() })
afterAll(async () => { await site.close() })

test('marker', async () => {
  let lost = 0
  for (let time = 0; time < 24; time += 1) {
    const page = await site.browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' })
    const words = []
    await page.addInitScript(() => {
      window.frames2 = 0
      const count = () => { window.frames2 += 1; requestAnimationFrame(count) }
      requestAnimationFrame(count)
    })
    page.on('console', (message) => words.push(message.text().slice(0, 400)))
    page.on('pageerror', (error) => words.push(`error ${error.message.slice(0, 200)} ${error.cause?.message}`))
    await page.goto(`${site.address}/components/button`)
    const isThere = await page.locator('#section-marker').waitFor({ timeout: 4000 }).then(() => true, () => false)
    if (isThere == false) {
      lost += 1
      const look = () => page.evaluate(() => {
        const mark = (id) => { const e = document.getElementById(id); return `${id}:${e == null ? 'gone' : Object.keys(e).some((k) => k.startsWith('__react')) ? 'awake' : 'asleep'}` }
        const bar = document.querySelector('#section-bar')
        const container = [document.getElementById('root'), document, document.body].find((e) => e != null && Object.keys(e).some((k) => k.startsWith('__reactContainer')))
        const fiber = container?.[Object.keys(container).find((k) => k.startsWith('__reactContainer'))]
        const root = fiber?.stateNode
        const lanes = root == null ? 'no root' : Object.fromEntries(['pendingLanes', 'suspendedLanes', 'pingedLanes', 'expiredLanes', 'callbackPriority', 'timeoutHandle', 'entangledLanes'].map((k) => [k, String(root[k])]).concat([['callbackNode', root.callbackNode != null], ['cancelPendingCommit', root.cancelPendingCommit != null]]))
        return JSON.stringify({ lanes, frames: window.frames2, list: performance.getEntriesByType('resource').filter((e) => e.name.includes('website-list')).map((e) => [Math.round(e.startTime), Math.round(e.responseEnd)]), parts: ['section-bar', 'section-links', 'component-content', 'docs-list', 'docs-footer', 'stage-title', 'facts-in-heading'].map(mark), bars: document.querySelectorAll('#section-bar').length, marker: document.querySelector('#section-marker')?.outerHTML.slice(0, 300), box: bar?.getBoundingClientRect(), current: bar?.querySelector('[aria-current]')?.textContent, scripts: performance.getEntriesByType('resource').filter((e) => e.name.includes('page-')).map((e) => [e.name.split('/').at(-1).slice(0, 16), Math.round(e.startTime), Math.round(e.responseEnd)]), now: performance.now(), hidden: document.visibilityState })
      })
      process._rawDebug(`NOTE ${time} lost ${await look()} WORDS ${words.join(' | ')}`)
      if (lost < 3) {
        const cdp = await page.context().newCDPSession(page)
        await cdp.send('Profiler.enable'); await cdp.send('Profiler.start')
        const before = await page.evaluate(() => [window.frames2, performance.now()])
        await page.waitForTimeout(1500)
        const after = await page.evaluate(() => [window.frames2, performance.now(), document.getAnimations().filter((a) => a.playState == 'running').map((a) => `${a.animationName ?? 'x'} ${a.effect?.target?.id || a.effect?.target?.className}`).slice(0, 8)])
        const { profile } = await cdp.send('Profiler.stop')
        const own = new Map(); const step = new Map(profile.nodes.map((n) => [n.id, n]))
        profile.samples.forEach((id, i) => { const { callFrame: f } = step.get(id); const k = `${f.functionName || 'anonymous'} ${f.url.split('/').at(-1).slice(0, 40)}:${f.lineNumber}:${f.columnNumber}`; own.set(k, (own.get(k) ?? 0) + (profile.timeDeltas[i] ?? 0) / 1000) })
        process._rawDebug(`NOTE ${time} profile ${JSON.stringify([before, after])} ${[...own].sort((a, b) => b[1] - a[1]).slice(0, 14).map(([k, t]) => `${Math.round(t)}ms ${k}`).join(' ; ')}`)
      }
      await page.mouse.move(100, 300); await page.mouse.wheel(0, 200); await page.waitForTimeout(1000)
      process._rawDebug(`NOTE ${time} after a scroll ${await look()}`)
    }
    await page.close()
  }
  process._rawDebug(`NOTE lost ${lost} of 40`)
}, 500000)
