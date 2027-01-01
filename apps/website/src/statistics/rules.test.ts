import { describe, expect, test } from 'vitest'

import { cleanAddress, cleanDetails, isEventAllowed } from './rules'

describe('what may be counted', () => {
  test('nothing without a yes', () => {
    expect(isEventAllowed('$pageview', [])).toBe(false)
    expect(isEventAllowed('command_copied', [])).toBe(false)
  })

  test('each purpose only allows its own', () => {
    expect(isEventAllowed('$pageview', ['visits'])).toBe(true)
    expect(isEventAllowed('command_copied', ['visits'])).toBe(false)

    expect(isEventAllowed('$pageview', ['use'])).toBe(false)
    expect(isEventAllowed('command_copied', ['use'])).toBe(true)
  })

  test('nothing that the service adds by itself', () => {
    expect(isEventAllowed('$autocapture', ['visits', 'use'])).toBe(false)
    expect(isEventAllowed('$identify', ['visits', 'use'])).toBe(false)
  })
})

describe('what leaves the browser', () => {
  test('an address loses everything behind the question mark', () => {
    const address =
      'https://touchmade.dev/components/tabs?search=secret&utm_source=mail#part'

    expect(cleanAddress(address)).toBe('https://touchmade.dev/components/tabs')
  })

  test('words of a search engine and click numbers of ads are never sent', () => {
    const cleaned = cleanDetails(
      {
        $pathname: '/components/tabs',
        ph_keyword: 'secret',
        gclid: 'number-of-an-ad',
        $session_entry_gclid: 'number-of-an-ad',
      },
      ['visits', 'use'],
    )

    expect(cleaned).toEqual({
      $pathname: '/components/tabs',
      $ip: '0.0.0.0',
      $geoip_disable: true,
    })
  })

  test('only the website somebody came from is sent, never its page', () => {
    const cleaned = cleanDetails(
      {
        $referrer: 'https://github.com/somebody/private-plans',
        $referring_domain: 'github.com',
      },
      ['visits'],
    )

    expect(cleaned).toEqual({
      $referring_domain: 'github.com',
      $ip: '0.0.0.0',
      $geoip_disable: true,
    })
  })

  test('a plain campaign word is sent as it is', () => {
    const campaign = {
      utm_source: 'http-banner',
      utm_medium: 'e_mail',
      utm_campaign: 'Launch-2026-12',
      utm_content: 'version-3.1',
    }

    expect(cleanDetails(campaign, ['visits'])).toMatchObject(campaign)
  })

  test.each([
    { kind: 'an address', word: 'https://other.example/jo' },
    { kind: 'an email', word: 'jo@example.com' },
    { kind: 'a sentence', word: 'red running shoes' },
    { kind: 'a phone number', word: '0541234567' },
    { kind: 'a short phone number', word: '555-0142' },
    { kind: 'a phone number in a word', word: 'call-jo-054-123-4567-today' },
    { kind: 'a word in another alphabet', word: 'שלום' },
    { kind: 'nothing at all', word: '' },
    { kind: 'a word that is too long', word: 'a'.repeat(41) },
    { kind: 'no text', word: null },
  ])('$kind in a campaign link is never sent', ({ word }) => {
    const cleaned = cleanDetails({ utm_source: word }, ['visits'])

    expect(cleaned).toEqual({ $ip: '0.0.0.0', $geoip_disable: true })
  })

  test('no event lets the service keep the internet address or look up a place', () => {
    const cleaned = cleanDetails({ $ip: '203.0.113.7' }, ['visits', 'use'])

    expect(cleaned).toEqual({ $ip: '0.0.0.0', $geoip_disable: true })
  })

  test('without a yes to visits no source is sent', () => {
    const cleaned = cleanDetails(
      {
        setting: 'size',
        utm_source: 'mail',
        $current_url: 'https://touchmade.dev/components/tabs?utm_source=mail',
        $referring_domain: 'google.com',
        $timezone: 'Europe/Berlin',
        $session_entry_utm_source: 'mail',
      },
      ['use'],
    )

    expect(cleaned).toEqual({
      setting: 'size',
      $current_url: 'https://touchmade.dev/components/tabs',
      $ip: '0.0.0.0',
      $geoip_disable: true,
    })
  })

  test('the searched word of a campaign link is never sent', () => {
    const cleaned = cleanDetails({ utm_term: 'shoes' }, ['visits'])

    expect(cleaned).toEqual({ $ip: '0.0.0.0', $geoip_disable: true })
  })

  test('only the four known campaign words are sent', () => {
    const cleaned = cleanDetails({ utm_visitor: 'jo', utm_id: '7' }, ['visits'])

    expect(cleaned).toEqual({ $ip: '0.0.0.0', $geoip_disable: true })
  })
})
