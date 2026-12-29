export type LinkPlace = 'in-app' | 'outside' | 'refused'

const OUTSIDE_STARTS = ['https:', 'http:', 'mailto:', 'tel:', 'sms:']

// Where an address leads. An address may come from a server or a person, and
// some addresses run code. Only the known kinds are opened.
export function readLinkPlace(href: string): LinkPlace {
  const address = href.trim().toLowerCase()

  if (address == '' || hasInvisibleSign(address)) {
    return 'refused'
  }

  const isKnownOutside = OUTSIDE_STARTS.some(function startsAddress(start) {
    return address.startsWith(start)
  })

  if (isKnownOutside || startsWithHost(address)) {
    return 'outside'
  }

  if (hasUnknownStart(address)) {
    return 'refused'
  }

  return 'in-app'
}

// A browser leaves out tabs and line breaks, so they can hide where a link
// really leads. No real address has them.
function hasInvisibleSign(address: string): boolean {
  return Array.from(address).some(function isInvisible(sign) {
    return sign < ' '
  })
}

// A browser reads //example.com as another site, and a backslash as a slash.
function startsWithHost(address: string): boolean {
  return address.replaceAll('\\', '/').startsWith('//')
}

// In /orders?at=10:30 the colon belongs to the page. In javascript:run() it
// ends the name of what opens it.
function hasUnknownStart(address: string): boolean {
  const [beforeColon = '', afterColon] = address.split(':')
  const isPartOfPage = ['/', '?', '#'].some(function isBeforeColon(sign) {
    return beforeColon.includes(sign)
  })

  return afterColon != null && isPartOfPage == false
}
