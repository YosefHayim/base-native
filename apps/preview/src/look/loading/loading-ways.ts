import type { SignName } from '../list/signs'
import { listSigns } from '../list/signs'
import type { LoadingSpeed } from './slow-pages'

export type LoadingWay = 'sign' | 'skeleton' | 'parts'

export const loadingWays = [
  {
    way: 'sign',
    title: 'A  The sign draws itself',
    line: 'One pen draws the sign of the component. Its shape then opens into the real one.',
  },
  {
    way: 'skeleton',
    title: 'B  The quiet plan',
    line: 'Every shape already has its right place. One light passes over all of them.',
  },
  {
    way: 'parts',
    title: 'C  The parts rebuild',
    line: 'The last component comes apart, and its parts build the next one.',
  },
] as const

export const speedSegments = [
  { name: 'fast', label: 'Fast' },
  { name: 'slow', label: 'Slow' },
  { name: 'very-slow', label: 'Very slow' },
  { name: 'lost', label: 'Lost' },
] as const

export function isLoadingWay(word: unknown): word is LoadingWay {
  return word == 'sign' || word == 'skeleton' || word == 'parts'
}

export function isLoadingSpeed(word: unknown): word is LoadingSpeed {
  return speedSegments.some(function hasName({ name }) {
    return name == word
  })
}

export function isListedName(word: unknown): word is SignName {
  return typeof word == 'string' && Object.hasOwn(listSigns, word)
}

// The page with the three side by side controls the rooms in it.
export interface LoadingRoomMessage {
  kind: 'load-page'
  name: SignName
  speed: LoadingSpeed
}

// A room that was still opening may have missed what was asked of all three.
export interface RoomListensMessage {
  kind: 'room-listens'
  name: SignName
  speed: LoadingSpeed
}

interface RoomAddress {
  way: LoadingWay
  name: SignName
  speed: LoadingSpeed
}

export function writeRoomAddress({ way, name, speed }: RoomAddress) {
  return `/look/loading-room?way=${way}&component=${name}&speed=${speed}` as const
}
