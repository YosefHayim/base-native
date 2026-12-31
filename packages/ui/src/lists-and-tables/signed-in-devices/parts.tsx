import { type ReactNode, useState } from 'react'
import {
  type StyleProp,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'
import type { ButtonStatus } from '../../buttons/status-button/status-button'
import type { SomeWords } from '../../design/language'
import { useLocale } from '../../design/locale'
import { useVibration } from '../../design/touchmade'
import { Announcement } from '../../device/announcement'
import { useMovedRowGuard } from '../../hooks/use-moved-row-guard'
import { useWords } from '../../hooks/use-words'
import { CrossFade } from '../../motion/cross-fade'
import { Entrance, type EntrancePreset } from '../../motion/entrance/entrance'
import { Text } from '../../words-and-labels/text/text'
import { type SignOutTarget, useDeviceSignOut } from '../use-device-sign-out'
import { useDevicesNow } from './now'
import {
  findDevice,
  hasKnownPlace,
  listOtherDevices,
  type SignedInDevice,
  writeAppAndPlace,
  writeLastActive,
} from './rules'
import { englishSignedInDevicesWords, type SignedInDevicesWords } from './words'

export interface SignedInDevicesProps {
  devices: readonly SignedInDevice[]
  // The device in somebody's hand. It stands first and can't sign itself out.
  thisDeviceId?: string | null
  // How the list itself is doing.
  status?: 'ready' | 'loading' | 'failed'
  onRetry?: () => void
  onSignOut?: (deviceId: string) => Promise<void> | void
  onSignOutOthers?: () => Promise<void> | void
  // The clock of the device decides without it.
  now?: Date
  label?: string
  words?: SomeWords<SignedInDevicesWords>
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

// What one row of the list shows and does.
export interface DeviceEntry {
  device: SignedInDevice
  appAndPlace: string
  // Null on a page that doesn't know the time yet, and for a signed out one.
  lastActive: string | null
  isGone: boolean
  buttonStatus: ButtonStatus
  isAsking: boolean
  question: string
  hasFailed: boolean
  // Without it there is no button, such as for this device.
  askToSignOut: (() => void) | undefined
  takeBack: () => void
  signOut: () => void
}

export interface AllOthersSignOut {
  isAsking: boolean
  question: string
  isLeaving: boolean
  // Somebody else is on the way out.
  isBlocked: boolean
  ask: () => void
  takeBack: () => void
  signOut: () => void
}

export interface DeviceList {
  words: SignedInDevicesWords
  // Null when the app didn't say which one this is.
  thisDevice: DeviceEntry | null
  otherDevices: readonly DeviceEntry[]
  // Null when there is no button for all of them.
  allOthers: AllOthersSignOut | null
  isEmpty: boolean
  // Somebody could sign out the device in their own hand.
  isEasyToMistake: boolean
  hasFailedForAll: boolean
  hasPlaceNote: boolean
}

interface SignedInDevicesFrameProps extends SignedInDevicesProps {
  titleStyle: StyleProp<TextStyle>
  listStyle: StyleProp<ViewStyle>
  renderLoading: (words: SignedInDevicesWords) => ReactNode
  renderProblem: (words: SignedInDevicesWords) => ReactNode
  renderList: (list: DeviceList) => ReactNode
}

export function SignedInDevicesFrame({
  devices,
  thisDeviceId = null,
  status = 'ready',
  onSignOut,
  onSignOutOthers,
  now: passedNow,
  label,
  words: passedWords,
  style,
  entrance,
  titleStyle,
  listStyle,
  renderLoading,
  renderProblem,
  renderList,
}: SignedInDevicesFrameProps) {
  const vibrate = useVibration()
  const locale = useLocale()
  const now = useDevicesNow(passedNow)
  const words = useWords(
    'signedInDevices',
    englishSignedInDevicesWords,
    passedWords,
  )
  const [spokenWords, setSpokenWords] = useState('')

  const thisDevice = findDevice(devices, thisDeviceId)
  const otherDevices = listOtherDevices(devices, thisDeviceId)
  const otherIds = otherDevices.map(readId)
  const { areRowsStill, pressParts } = useMovedRowGuard(otherIds.join(' '))
  const signOut = useDeviceSignOut({
    deviceIds: devices.map(readId),
    otherIds,
    onSignOut,
    onSignOutOthers,
    onDone: function sayDone(target) {
      vibrate('success')
      setSpokenWords(describeDone(target))
    },
    onFail: function sayFailure(target) {
      vibrate('warning')
      setSpokenWords(describeFailure(target))
    },
  })
  const {
    steps,
    asked,
    failedIds,
    haveOthersFailed,
    isLeavingAll,
    remainingCount,
  } = signOut
  const isSomeoneLeaving = Object.values(steps).includes('leaving')

  function describeDone({ deviceId }: SignOutTarget): string {
    if (deviceId == null) {
      return words.othersSignedOut
    }

    return words.signedOutDevice(nameDevice(deviceId))
  }

  function describeFailure({ deviceId }: SignOutTarget): string {
    if (deviceId == null) {
      return words.othersNotSignedOut
    }

    return `${nameDevice(deviceId)}: ${words.notSignedOut}`
  }

  function nameDevice(deviceId: string): string {
    return findDevice(devices, deviceId)?.name ?? ''
  }

  function askAbout(target: SignOutTarget, question: string) {
    if (areRowsStill()) {
      signOut.ask(target)
      setSpokenWords(question)
    }
  }

  function takeBack() {
    signOut.takeBack()
    setSpokenWords('')
  }

  // Without knowing this device, "all others" could be this one too.
  function canSignOutOthers(): boolean {
    if (onSignOutOthers == null || thisDevice == null) {
      return false
    }

    // One other device has its own button.
    if (onSignOut != null && isLeavingAll == false) {
      return remainingCount > 1
    }

    return remainingCount > 0
  }

  function describeThisDevice(device: SignedInDevice): DeviceEntry {
    return {
      device,
      appAndPlace: writeAppAndPlace(device, words.unknownPlace),
      lastActive: words.activeNow,
      isGone: false,
      buttonStatus: 'idle',
      isAsking: false,
      question: words.question(device.name),
      hasFailed: false,
      askToSignOut: undefined,
      takeBack,
      signOut: function keepThisDevice() {},
    }
  }

  function describeOtherDevice(device: SignedInDevice): DeviceEntry {
    const question = words.question(device.name)
    const step = steps[device.id]
    let buttonStatus: ButtonStatus = 'idle'

    if (step == 'leaving') {
      buttonStatus = 'loading'
    }

    let lastActive: string | null = null

    if (now != null && step != 'left') {
      lastActive = writeLastActive(device, { now, locale, words })
    }

    let askToSignOut: (() => void) | undefined

    if (onSignOut != null) {
      askToSignOut = function askAboutDevice() {
        askAbout({ deviceId: device.id }, question)
      }
    }

    return {
      device,
      appAndPlace: writeAppAndPlace(device, words.unknownPlace),
      lastActive,
      isGone: step == 'left',
      buttonStatus,
      isAsking: asked?.deviceId == device.id,
      question,
      hasFailed: failedIds.includes(device.id),
      askToSignOut,
      takeBack,
      signOut: function confirm() {
        if (areRowsStill()) {
          signOut.signOut(device.id)
        }
      },
    }
  }

  function describeAllOthers(): AllOthersSignOut | null {
    if (canSignOutOthers() == false) {
      return null
    }

    const question = words.othersQuestion(remainingCount)

    return {
      isAsking: asked != null && asked.deviceId == null,
      question,
      isLeaving: isLeavingAll,
      isBlocked: isSomeoneLeaving && isLeavingAll == false,
      ask: function askAboutAll() {
        askAbout({ deviceId: null }, question)
      },
      takeBack,
      signOut: signOut.signOutOthers,
    }
  }

  function describeList(): DeviceList {
    let thisEntry: DeviceEntry | null = null

    if (thisDevice != null) {
      thisEntry = describeThisDevice(thisDevice)
    }

    const isEasyToMistake =
      onSignOut != null && thisDevice == null && devices.length > 0

    return {
      words,
      thisDevice: thisEntry,
      otherDevices: otherDevices.map(describeOtherDevice),
      allOthers: describeAllOthers(),
      isEmpty: devices.length == 0,
      isEasyToMistake,
      // The app can load the list again, and then they may be gone.
      hasFailedForAll: haveOthersFailed && remainingCount > 0,
      hasPlaceNote: hasKnownPlace(devices),
    }
  }

  return (
    <Entrance preset={entrance} style={style}>
      <Text accessibilityRole="header" style={titleStyle}>
        {label ?? words.title}
      </Text>

      <CrossFade name={status}>
        {status == 'loading' && renderLoading(words)}

        {status == 'failed' && renderProblem(words)}

        {status == 'ready' && (
          <View {...pressParts} style={listStyle}>
            {renderList(describeList())}
          </View>
        )}
      </CrossFade>

      <Announcement words={spokenWords} />
    </Entrance>
  )
}

interface BoxProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

export function LoadingBox({
  label,
  children,
  style,
}: BoxProps & { label: string }) {
  return (
    <View accessibilityLabel={label} role="status" style={style}>
      {children}
    </View>
  )
}

export function DeviceItems({ children, style }: BoxProps) {
  return (
    <View role="list" style={style}>
      {children}
    </View>
  )
}

export function DeviceItem({ children, style }: BoxProps) {
  return (
    <View role="listitem" style={style}>
      {children}
    </View>
  )
}

// Fades between the device and the question about it.
export function DeviceSheet({
  isAsking,
  children,
}: {
  isAsking: boolean
  children: ReactNode
}) {
  let sheetName = 'device'

  if (isAsking) {
    sheetName = 'question'
  }

  return <CrossFade name={sheetName}>{children}</CrossFade>
}

// Fades between the button for all others and its question.
export function AllOthersSheet({
  isAsking,
  children,
}: {
  isAsking: boolean
  children: ReactNode
}) {
  return <CrossFade name={`others-${isAsking}`}>{children}</CrossFade>
}

function readId({ id }: SignedInDevice): string {
  return id
}
