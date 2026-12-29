import type { ComponentType, PropsWithChildren } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { afterAll, beforeAll, describe, expect, test, vi } from 'vitest'

import datePickerCopy from '@/copy/date-picker.json'

import { catalogueCardPictures } from '@/docs/catalogue/catalogue-card-pictures'

interface Visit {
  zone: string
  moment: string
  language: string
}

type DrawnPages = Map<string, string>

const BUILD: Visit = {
  zone: 'UTC',
  moment: '2026-12-27T09:14:00Z',
  language: 'en-US',
}

const VISITS: Visit[] = [
  {
    zone: 'America/Los_Angeles',
    moment: '2026-12-28T20:41:00Z',
    language: 'en-US',
  },
  {
    zone: 'Pacific/Auckland',
    moment: '2027-02-05T16:20:00Z',
    language: 'de-DE',
  },
  { zone: 'UTC', moment: '2028-01-31T09:14:00Z', language: 'he-IL' },
]

// Only the examples of a page are drawn here, not the page around them.
vi.mock('@/docs/component-page/component-page', function replacePage() {
  return {
    ComponentPage: function ComponentPage({ children }: PropsWithChildren) {
      return children
    },
  }
})

const LOADING_MILLISECONDS = 120_000
const LIMITED_PICKER = 'a date picker with a last day'

// Every control has a card picture, so a new one is tested by itself.
const hrefs = Object.keys(
  catalogueCardPictures,
) as (keyof typeof catalogueCardPictures)[]
const visitedPages = new Map<Visit, DrawnPages>()

const RealDateFormat = Intl.DateTimeFormat
const RealNumberFormat = Intl.NumberFormat

// Stands in for a browser that is set to another language. A control that names
// its own language still gets that one.
function setBrowserLanguage(language: string) {
  vi.spyOn(Intl, 'DateTimeFormat').mockImplementation(function createDateFormat(
    locale = language,
    options,
  ) {
    return new RealDateFormat(locale, options)
  })
  vi.spyOn(Intl, 'NumberFormat').mockImplementation(function createNumberFormat(
    locale = language,
    options,
  ) {
    return new RealNumberFormat(locale, options)
  })
  vi.spyOn(Number.prototype, 'toLocaleString').mockImplementation(
    function writeNumber(this: number, locale = language, options) {
      return new RealNumberFormat(locale, options).format(this)
    },
  )
  vi.spyOn(Date.prototype, 'toLocaleDateString').mockImplementation(
    function writeDay(this: Date, locale = language, options) {
      return new RealDateFormat(locale, options).format(this)
    },
  )
  vi.spyOn(Date.prototype, 'toLocaleTimeString').mockImplementation(
    function writeTime(this: Date, locale = language, options) {
      return new RealDateFormat(locale, options).format(this)
    },
  )
}

// A visitor's browser reads the files again, on its own day, in its own zone
// and in its own language. So does this, and a day or a word that a file keeps
// at the top is found as well.
async function drawAllPages(visit: Visit): Promise<DrawnPages> {
  vi.stubEnv('TZ', visit.zone)
  vi.setSystemTime(new Date(visit.moment))
  setBrowserLanguage(visit.language)
  vi.resetModules()

  const { DatePicker } = await import('touchmade/date-picker')
  const { DirectionProvider } = await import('touchmade/direction')
  const { catalogueCardPictures: samples } = await import(
    '@/docs/catalogue/catalogue-card-pictures'
  )
  const { cataloguePlaygrounds: playgrounds } = await import(
    '@/docs/catalogue/catalogue-playgrounds'
  )
  const drawnPages: DrawnPages = new Map()

  for (const href of hrefs) {
    const slug = href.replace('/components/', '')
    const { default: PageExamples }: { default: ComponentType } = await import(
      `../../app/(docs)/components/${slug}.tsx`
    )
    const Sample = samples[href]

    const page = renderToStaticMarkup(
      <DirectionProvider direction="ltr">
        <PageExamples />
        <Sample />
        {playgrounds[href]?.start}
      </DirectionProvider>,
    )

    drawnPages.set(href, page)
  }

  const limitedPicker = renderToStaticMarkup(
    <DatePicker
      labels={datePickerCopy.labels}
      layout="rangePresets"
      maxDate={new Date(2026, 11, 31)}
    />,
  )

  drawnPages.set(LIMITED_PICKER, limitedPicker)

  return drawnPages
}

describe('a page that is built once and read later', function describePages() {
  let builtPages: DrawnPages = new Map()

  beforeAll(async function drawEveryVisit() {
    vi.useFakeTimers({ toFake: ['Date'] })
    builtPages = await drawAllPages(BUILD)

    for (const visit of VISITS) {
      visitedPages.set(visit, await drawAllPages(visit))
    }
  }, LOADING_MILLISECONDS)

  afterAll(function letTheClockGo() {
    vi.useRealTimers()
    vi.unstubAllEnvs()
    vi.restoreAllMocks()
  })

  test.each([...hrefs, LIMITED_PICKER])(
    '%s starts the same on another day, in another time zone and language',
    function startsTheSame(href) {
      for (const visit of VISITS) {
        const isSame =
          visitedPages.get(visit)?.get(href) == builtPages.get(href)
        const visitName = `${visit.moment} in ${visit.zone}, ${visit.language}`

        expect(isSame, visitName).toBe(true)
      }
    },
  )
})
