import { describe, expect, test } from 'vitest'

import {
  copyCommand,
  findBanner,
  findInBanner,
  goToOtherPage,
  LONGEST_VISIT_MILLISECONDS,
  listEventNames,
  listKeptByService,
  openSettingsFromFooter,
  openSiteForVisitors,
  pressAnswer,
  QUIET_MILLISECONDS,
  readKeptNumber,
  startVisit,
  VISITOR_NOTE,
  visit,
  waitForEvent,
} from './visitor.ts'

const PRIVATE_WORDS = [
  'ad-number',
  'typed-here',
  'typed-there',
  'gclid',
  'google.com/search',
]

// Whoever adds a detail here also adds it to the privacy page.
const detailsOfEveryEvent = [
  '$browser',
  '$browser_version',
  '$current_url',
  '$device_type',
  '$geoip_disable',
  '$host',
  '$ip',
  '$lib',
  '$lib_version',
  '$os',
  '$os_version',
  '$pathname',
  '$process_person_profile',
  '$session_id',
  '$window_id',
]

const detailsOfVisits = [
  '$browser_language',
  '$pageview_id',
  '$referring_domain',
  '$screen_height',
  '$screen_width',
  '$timezone',
  '$viewport_height',
  '$viewport_width',
]

// Around the details stand the name, the moment, the number of the visitor and
// the key of the project.
const partsOfEvent = [
  'api_key',
  'distinct_id',
  'event',
  'properties',
  'timestamp',
]

openSiteForVisitors()

async function readEverythingWritten() {
  const written = await visit.page.evaluate(function readWritten() {
    return window.everythingWritten
  })

  return written.map(decodeURIComponent).join('\n')
}

function expectNoPrivateWords(text: string) {
  for (const word of PRIVATE_WORDS) {
    expect(text).not.toContain(word)
  }
}

function listDetails(eventName: string) {
  const event = visit.events.find(function hasName(sentEvent) {
    return sentEvent.event == eventName
  })

  if (event == undefined) {
    throw new Error(`No ${eventName} event was sent`)
  }

  return Object.keys(event.properties).sort()
}

async function allowOnly(purposeName: string) {
  await findInBanner('Cookie settings').click()
  await findBanner().getByRole('switch', { name: purposeName }).click()
  await pressAnswer('Save this choice')
}

describe('counting visitors', { timeout: LONGEST_VISIT_MILLISECONDS }, () => {
  test('after an OK the visit, its campaign and a copied command are counted', async () => {
    await startVisit({})
    await pressAnswer('OK')
    await waitForEvent('$pageview')
    await copyCommand()
    await waitForEvent('command_copied')

    const [pageView] = visit.events

    if (pageView == undefined) {
      throw new Error('No visit was sent')
    }

    expect(pageView.properties.utm_source).toBe('letter')
    expect(pageView.properties.$pathname).toBe('/components/button')
    expect(listEventNames()).toEqual(['$pageview', 'command_copied'])

    await goToOtherPage()

    await expect
      .poll(listEventNames, { timeout: 10_000 })
      .toEqual(['$pageview', 'command_copied', '$pageview'])
  })

  test('after an OK typed words and the number of an ad are never written or sent', async () => {
    await startVisit({})
    await pressAnswer('OK')
    await waitForEvent('$pageview')
    await copyCommand()
    await waitForEvent('command_copied')
    await goToOtherPage()
    await visit.page.waitForTimeout(QUIET_MILLISECONDS)

    expectNoPrivateWords(await readEverythingWritten())
    expectNoPrivateWords(JSON.stringify(visit.events))
    expectNoPrivateWords(JSON.stringify(visit.sentHeaders))
    expectNoPrivateWords(visit.requests.join('\n'))
  })

  test('an OK keeps one random number in the browser, and no cookie', async () => {
    await startVisit({})
    await pressAnswer('OK')
    await waitForEvent('$pageview')

    const number = await readKeptNumber()

    expect(visit.events[0]?.distinct_id).toBe(number)
    expect(await visit.context.cookies()).toEqual([])
    expect(await listKeptByService()).toEqual([VISITOR_NOTE])

    await visit.page.reload()
    await expect.poll(listEventNames, { timeout: 10_000 }).toHaveLength(2)

    expect(visit.events[1]?.distinct_id).toBe(number)
    expect(await readKeptNumber()).toBe(number)
  })

  test('only the details on the privacy page are sent', async () => {
    await startVisit({})
    await pressAnswer('OK')
    await waitForEvent('$pageview')
    await copyCommand()
    await waitForEvent('command_copied')

    const allDetails = [...detailsOfEveryEvent, ...detailsOfVisits]

    expect(listDetails('$pageview')).toEqual(
      [...allDetails, 'utm_source'].sort(),
    )
    expect(listDetails('command_copied')).toEqual(
      [...allDetails, 'command'].sort(),
    )
    expect(visit.events[0]?.properties.$referring_domain).toBe('www.google.com')

    for (const event of visit.events) {
      expect(Object.keys(event).sort()).toEqual(partsOfEvent)
    }
  })

  test('who allows only visits is not counted for what gets used', async () => {
    await startVisit({})
    await findInBanner('Cookie settings').click()

    const switches = findBanner().getByRole('switch')

    expect(await switches.first().isChecked()).toBe(false)
    expect(await switches.last().isChecked()).toBe(false)

    await switches.first().click()
    await pressAnswer('Save this choice')
    await waitForEvent('$pageview')
    await copyCommand()
    await visit.page.waitForTimeout(QUIET_MILLISECONDS)

    expect(listEventNames()).toEqual(['$pageview'])
  })

  test('who allows only what gets used sends no visit and no source', async () => {
    await startVisit({})
    await allowOnly('What gets used')
    await copyCommand()
    await waitForEvent('command_copied')
    await goToOtherPage()
    await visit.page.waitForTimeout(QUIET_MILLISECONDS)

    const written = await readEverythingWritten()

    expect(listEventNames()).toEqual(['command_copied'])
    expect(listDetails('command_copied')).toEqual(
      [...detailsOfEveryEvent, 'command'].sort(),
    )
    expectNoPrivateWords(written)
    expect(written).not.toContain('letter')
    expect(JSON.stringify(visit.events)).not.toContain('letter')
  })

  test('a campaign word that is no plain word stays here, and the visit counts', async () => {
    await startVisit({
      firstPage:
        '/components/button?utm_source=http-banner&utm_medium=https%3A%2F%2Fother.example%2Fjo&utm_content=jo%40example.com&utm_campaign=054-123-4567&utm_term=shoes',
    })
    await pressAnswer('OK')
    await waitForEvent('$pageview')

    const [pageView] = visit.events

    if (pageView == undefined) {
      throw new Error('No visit was sent')
    }

    const campaignNames = Object.keys(pageView.properties).filter(
      function isOfCampaign(name) {
        return name.startsWith('utm_')
      },
    )

    expect(campaignNames).toEqual(['utm_source'])
    expect(pageView.properties.utm_source).toBe('http-banner')
  })

  test('without storage a No counts nothing and an OK counts this page', async () => {
    await startVisit({ firstPage: '/getting-started', hasStorage: false })
    await pressAnswer('No')
    await visit.page.waitForTimeout(QUIET_MILLISECONDS)

    expect(visit.requests).toEqual([])

    await openSettingsFromFooter()
    await pressAnswer('OK')
    await waitForEvent('$pageview')

    expect(visit.failures).toEqual([])
  })

  test('a component in the preview card of the list neither asks nor counts', async () => {
    await startVisit({ firstPage: '/components/button' })
    await visit.page.setViewportSize({ width: 1440, height: 900 })

    const rowOfPlayButton = visit.page.locator(
      '#docs-list a[href="/components/play-button"]',
    )
    const cardWithPiece = visit.page
      .frameLocator('#preview-card iframe >> nth=0')
      .locator('#piece')

    await rowOfPlayButton.hover()
    await cardWithPiece.waitFor()
    await visit.page.waitForTimeout(QUIET_MILLISECONDS)

    const questionInCard = visit.page
      .frameLocator('#preview-card iframe >> nth=0')
      .locator('.consent-card')

    expect(await questionInCard.count()).toBe(0)

    await pressAnswer('OK')
    await waitForEvent('$pageview')
    await rowOfPlayButton.hover()
    await visit.page.waitForTimeout(QUIET_MILLISECONDS)

    expect(listEventNames()).toEqual(['$pageview'])
  })

  test('the website works when the service is blocked', async () => {
    await startVisit({ service: 'blocked' })
    await pressAnswer('OK')
    await copyCommand()
    await goToOtherPage()
    await visit.page.waitForTimeout(QUIET_MILLISECONDS)

    expect(visit.requests).not.toEqual([])
    expect(visit.failures).toEqual([])
  })
})
