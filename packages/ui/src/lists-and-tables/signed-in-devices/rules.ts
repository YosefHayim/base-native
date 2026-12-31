import {
  MILLISECONDS_IN_MINUTE,
  MINUTES_IN_HOUR,
} from '../../dates-and-times/time-units'
import type { IconName } from '../../icons/icon/icon'
import {
  countDaysAgo,
  writeNotificationDay,
} from '../../screens/notifications-rules'

export interface SignedInDevice {
  // The id of the sign-in, so a phone that signs in again gets a new one.
  id: string
  // Such as "Pixel 11" or "Windows computer".
  name: string
  icon?: IconName
  // Such as Chrome, where a browser is signed in.
  app?: string
  // Without a place or a time, the list says that it is unknown.
  place?: string | null
  lastActiveAt?: Date | null
}

export interface LastActiveWords {
  activeNow: string
  minutesAgo: (minutes: number) => string
  hoursAgo: (hours: number) => string
  // The day as it is written: a weekday this week, and a date before that.
  lastActive: (day: string) => string
  yesterday: string
  unknownTime: string
}

interface LastActiveSettings {
  now: Date
  locale: string | undefined
  words: LastActiveWords
}

const MINUTES_THAT_ARE_NOW = 2

function readTime(device: SignedInDevice): number | null {
  const milliseconds = device.lastActiveAt?.getTime() ?? Number.NaN

  // A date that couldn't be read is a date nobody knows.
  if (Number.isNaN(milliseconds)) {
    return null
  }

  return milliseconds
}

export function findDevice(
  devices: readonly SignedInDevice[],
  deviceId: string | null,
): SignedInDevice | null {
  const foundDevice = devices.find(function isWanted(device) {
    return device.id == deviceId
  })

  return foundDevice ?? null
}

// The one used last comes first, and the ones without a time come last.
export function listOtherDevices(
  devices: readonly SignedInDevice[],
  thisDeviceId: string | null,
): SignedInDevice[] {
  const otherDevices = devices.filter(function isOther(device) {
    return device.id != thisDeviceId
  })

  return otherDevices.sort(function compareTimes(first, second) {
    const firstTime = readTime(first) ?? 0
    const secondTime = readTime(second) ?? 0

    return secondTime - firstTime
  })
}

export function writeLastActive(
  device: SignedInDevice,
  { now, locale, words }: LastActiveSettings,
): string {
  const time = readTime(device)

  if (time == null) {
    return words.unknownTime
  }

  const minutes = Math.floor((now.getTime() - time) / MILLISECONDS_IN_MINUTE)

  // The clock of a server can be a little ahead of the phone.
  if (minutes < MINUTES_THAT_ARE_NOW) {
    return words.activeNow
  }

  if (minutes < MINUTES_IN_HOUR) {
    return words.minutesAgo(minutes)
  }

  const day = new Date(time)

  if (countDaysAgo(day, now) == 0) {
    return words.hoursAgo(Math.floor(minutes / MINUTES_IN_HOUR))
  }

  const dayName = writeNotificationDay(day, {
    now,
    locale,
    // Never written: a time of today is told in hours.
    today: '',
    yesterday: words.yesterday,
  })

  return words.lastActive(dayName)
}

export function writeAppAndPlace(
  { app = '', place }: SignedInDevice,
  unknownPlace: string,
): string {
  let shownPlace = unknownPlace

  if (place != null && place.trim() != '') {
    shownPlace = place
  }

  if (app.trim() == '') {
    return shownPlace
  }

  return `${app} · ${shownPlace}`
}

export function hasKnownPlace(devices: readonly SignedInDevice[]): boolean {
  return devices.some(function isPlaceKnown({ place }) {
    return place != null && place.trim() != ''
  })
}
