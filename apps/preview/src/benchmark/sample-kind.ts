export type SampleKind = 'buttons' | 'paper' | 'tamagui' | 'expoUi' | 'views'

export const sampleKinds: readonly SampleKind[] = [
  'buttons',
  'paper',
  'tamagui',
  'expoUi',
  'views',
]

export function isSampleKind(value: string): value is SampleKind {
  return sampleKinds.some(function matchesKind(kind) {
    return kind == value
  })
}

function readProfileValue(url: string): string | null {
  const queryStart = url.indexOf('?')

  if (queryStart < 0) {
    return null
  }

  const query = url.slice(queryStart + 1)
  const pairs = query.split('&')
  const profilePair = pairs.find(function isProfilePair(pair) {
    return pair.startsWith('profile=')
  })

  if (profilePair == null) {
    return null
  }

  return profilePair.slice('profile='.length)
}

export function readSampleKindFromUrl(url: string): SampleKind | null {
  const requestedKind = readProfileValue(url)

  if (requestedKind == null || !isSampleKind(requestedKind)) {
    return null
  }

  return requestedKind
}
