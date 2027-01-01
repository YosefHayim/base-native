import {
  type BuiltSite,
  builtFolder,
  openBuiltSite,
} from '../build-steps/open-built-site.ts'

// When each watched part of a page first answered, by its name.
interface ReadyTimes {
  [partName: string]: number | undefined
  firstPart?: number
  firstWindow?: number
}

// What the page notes down about itself while it loads.
declare global {
  interface Window {
    readyTimes: ReadyTimes
    longestTask: number
    busyTime: number
  }
}

// How long a visitor on a slow phone waits until a page answers. Run it after
// "pnpm build:site": node scripts/measure-ready-time.ts
const kindsOfPages = [
  '/',
  '/components/button',
  '/components/cart-screen',
  '/design',
  '/components/icon',
]
const RUN_COUNT = 3

// The slow 4G and the slow phone of Google's speed test.
// https://github.com/GoogleChrome/lighthouse/blob/main/docs/throttling.md
const SLOW_LINE = {
  offline: false,
  latency: 562.5,
  downloadThroughput: (1474.56 * 1024) / 8,
  uploadThroughput: (675 * 1024) / 8,
}
const TIMES_SLOWER = 4
const phone = { width: 412, height: 823 }

// Runs in the page before its scripts. React leaves its marks on every element
// that answers.
function noteReadyTimes() {
  window.readyTimes = {}

  const watchedParts = {
    firstPart: '[role=main] button, [role=main] [role=button], [role=main] a',
    header: '[role=banner] button, [role=banner] a, header button, header a',
    lastPart: '[role=contentinfo] a',
  }

  function isAwake(element: Element) {
    return Object.keys(element).some(function isMarkOfReact(name) {
      return name.startsWith('__reactProps')
    })
  }

  // The last part of the first window counts too: a page can answer on top while
  // what most people press still sleeps. What is hidden or can't be pressed yet
  // is only a picture.
  function isFirstWindowAwake() {
    const controls = document.querySelectorAll(
      '[role=main] :is(button, a, [role=button], input)',
    )
    const shownControls = [...controls].filter(function isShown(control) {
      const { top, bottom, width } = control.getBoundingClientRect()
      const isInWindow = top < window.innerHeight && bottom > 0 && width > 0

      return (
        isInWindow && control.closest('[inert], [aria-hidden=true]') == null
      )
    })

    return shownControls.length > 0 && shownControls.every(isAwake)
  }

  function look() {
    if (window.readyTimes.firstWindow == null && isFirstWindowAwake()) {
      window.readyTimes.firstWindow = Math.round(performance.now())
    }

    for (const [name, selector] of Object.entries(watchedParts)) {
      const element = document.querySelector(selector)

      if (
        window.readyTimes[name] == null &&
        element != null &&
        isAwake(element)
      ) {
        window.readyTimes[name] = Math.round(performance.now())
      }
    }

    requestAnimationFrame(look)
  }

  look()

  window.longestTask = 0
  window.busyTime = 0

  const observer = new PerformanceObserver(function addTasks(tasks) {
    for (const { duration } of tasks.getEntries()) {
      window.longestTask = Math.max(window.longestTask, duration)
      window.busyTime += duration
    }
  })

  observer.observe({ type: 'longtask', buffered: true })
}

async function measureOnce(site: BuiltSite, path: string) {
  const context = await site.browser.newContext({
    viewport: phone,
    isMobile: true,
    hasTouch: true,
    ignoreHTTPSErrors: true,
  })
  const page = await context.newPage()
  const session = await context.newCDPSession(page)

  await page.addInitScript(noteReadyTimes)
  await session.send('Network.enable')
  await session.send('Network.emulateNetworkConditions', SLOW_LINE)
  await session.send('Emulation.setCPUThrottlingRate', { rate: TIMES_SLOWER })
  await page.goto(`${site.address}${path}`, { waitUntil: 'commit' })
  await page.waitForFunction(function isFirstPartReady() {
    return window.readyTimes?.firstPart != null
  })
  await page.waitForTimeout(6000)

  const times = await page.evaluate(function readTimes() {
    const [firstPaint] = performance.getEntriesByName('first-contentful-paint')
    const scripts = performance
      .getEntriesByType('resource')
      .filter(function isScript(entry): entry is PerformanceResourceTiming {
        return (
          entry instanceof PerformanceResourceTiming &&
          entry.initiatorType == 'script'
        )
      })

    return {
      drawn: Math.round(firstPaint?.startTime ?? Number.NaN),
      ...window.readyTimes,
      longestTask: Math.round(window.longestTask),
      busyTime: Math.round(window.busyTime),
      kilobytes: Math.round(
        scripts.reduce(function add(total, { encodedBodySize }) {
          return total + encodedBodySize
        }, 0) / 1024,
      ),
      scriptsArrived: Math.round(
        Math.max(
          ...scripts.map(function readEnd({ responseEnd }) {
            return responseEnd
          }),
        ),
      ),
    }
  })

  await context.close()

  return times
}

function pickMiddle(numbers: (number | undefined)[]) {
  const sorted = numbers.toSorted(function compare(first, second) {
    return Number(first) - Number(second)
  })

  return sorted[Math.floor(sorted.length / 2)]
}

const siteFolder = process.argv[2] ?? builtFolder
const site = await openBuiltSite(siteFolder, { isLikeLive: true })

for (const path of kindsOfPages) {
  const runs: Record<string, number | undefined>[] = []

  for (let run = 0; run < RUN_COUNT; run += 1) {
    runs.push(await measureOnce(site, path))
  }

  const [firstRun = {}] = runs
  const names = Object.keys(firstRun)
  const middles = names.map(function readMiddle(name) {
    const middle = pickMiddle(
      runs.map(function readTime(times) {
        return times[name]
      }),
    )

    return `${name} ${middle}`
  })

  console.log(`${path}: ${middles.join(', ')}`)
}

await site.close()
