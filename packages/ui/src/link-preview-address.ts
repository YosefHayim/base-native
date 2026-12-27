const PROTOCOLS = ['https://', 'http://']
const COMMON_START = 'www.'

export function readSiteName(url: string): string {
  const address = leaveOutProtocol(url.trim())
  const endOfHost = findEndOfHost(address)
  const host = address.slice(0, endOfHost)

  // A sign-in name before the @ can pretend to be the site.
  const hostAfterName = host.split('@').at(-1) ?? host
  const hostWithoutPort = hostAfterName.split(':').at(0) ?? hostAfterName
  const siteName = hostWithoutPort.toLowerCase()

  if (siteName.startsWith(COMMON_START)) {
    return siteName.slice(COMMON_START.length)
  }

  return siteName
}

// A link can also start an app or run code. Those are not opened from a message.
export function canOpenAddress(url: string): boolean {
  const smallUrl = url.trim().toLowerCase()

  return PROTOCOLS.some(function startsWithProtocol(protocol) {
    return smallUrl.startsWith(protocol)
  })
}

function leaveOutProtocol(url: string): string {
  const smallUrl = url.toLowerCase()

  const usedProtocol = PROTOCOLS.find(function startsWithProtocol(protocol) {
    return smallUrl.startsWith(protocol)
  })

  if (usedProtocol == null) {
    return url
  }

  return url.slice(usedProtocol.length)
}

function findEndOfHost(address: string): number {
  let endOfHost = address.length

  for (const endSign of ['/', '?', '#', '\\']) {
    const place = address.indexOf(endSign)

    if (place != -1) {
      endOfHost = Math.min(endOfHost, place)
    }
  }

  return endOfHost
}
