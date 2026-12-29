import { describe, expect, it } from 'vitest'

import { canOpenAddress, readSiteName } from './link-preview-address'

describe('the site a link leads to', function siteOfLink() {
  it('is the short name without the rest of the address', function short() {
    expect(readSiteName('https://www.rijksmuseum.nl/en/visit?day=2')).toBe(
      'rijksmuseum.nl',
    )
    expect(readSiteName('HTTP://Shop.Example.com:8080#top')).toBe(
      'shop.example.com',
    )
    expect(readSiteName('example.com/path')).toBe('example.com')
  })

  it('is the real site, not a name written before it', function honest() {
    expect(readSiteName('https://bank.com@evil.example/login')).toBe(
      'evil.example',
    )
    expect(readSiteName('https://evil.example\\@bank.com')).toBe('evil.example')
  })

  it('opens only web pages', function onlyWeb() {
    expect(canOpenAddress('https://example.com')).toBe(true)
    expect(canOpenAddress('javascript:alert(1)')).toBe(false)
    expect(canOpenAddress('example.com')).toBe(false)
  })
})
