import { useState } from 'react'
import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native'
import { Button } from '../buttons/button'
import { type ButtonStatus, StatusButton } from '../buttons/status-button'
import type { Design } from '../design/design'
import {
  prepareStyles,
  useStyles,
  useVibration,
} from '../design/design-provider'
import type { SomeWords } from '../design/language'
import { useLocale } from '../design/locale'
import { Announcement } from '../device/announcement'
import { Skeleton } from '../feedback/skeleton'
import { useMovedRowGuard } from '../hooks/use-moved-row-guard'
import { useWords } from '../hooks/use-words'
import { CrossFade } from '../motion/cross-fade'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { Text } from '../words-and-labels/text'
import { useDevicesNow } from './signed-in-devices-now'
import { DeviceRow, SignOutQuestion } from './signed-in-devices-row'
import {
  findDevice,
  hasKnownPlace,
  listOtherDevices,
  type SignedInDevice,
  writeLastActive,
} from './signed-in-devices-rules'
import {
  englishSignedInDevicesWords,
  type SignedInDevicesWords,
} from './signed-in-devices-words'
import { type SignOutTarget, useDeviceSignOut } from './use-device-sign-out'

export type { SignedInDevice } from './signed-in-devices-rules'

interface SignedInDevicesProps {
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

export function SignedInDevices({
  devices,
  thisDeviceId = null,
  status = 'ready',
  onRetry,
  onSignOut,
  onSignOutOthers,
  now: passedNow,
  label,
  words: passedWords,
  style,
  entrance,
}: SignedInDevicesProps) {
  const styles = useStyles(createStyles)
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
  const isAskingAboutAll = asked != null && asked.deviceId == null
  const isEasyToMistake =
    onSignOut != null && thisDevice == null && devices.length > 0
  // The app can load the list again after a failure, and then they may be gone.
  const hasFailedForAll = haveOthersFailed && remainingCount > 0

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

  function showOtherDevice(device: SignedInDevice) {
    const question = words.question(device.name)

    if (asked?.deviceId == device.id) {
      return (
        <SignOutQuestion
          question={question}
          words={words}
          onCancel={takeBack}
          onSignOut={function confirm() {
            if (areRowsStill()) {
              signOut.signOut(device.id)
            }
          }}
        />
      )
    }

    let askFirst: (() => void) | undefined

    if (onSignOut != null) {
      askFirst = function askAboutDevice() {
        askAbout({ deviceId: device.id }, question)
      }
    }

    return (
      <DeviceRow
        device={device}
        isThisDevice={false}
        lastActive={now && writeLastActive(device, { now, locale, words })}
        step={steps[device.id] ?? null}
        words={words}
        onSignOut={askFirst}
      />
    )
  }

  function showList() {
    if (devices.length == 0) {
      return <Text style={styles.note}>{words.empty}</Text>
    }

    return (
      <View role="list">
        {thisDevice != null && (
          <View role="listitem">
            <DeviceRow
              device={thisDevice}
              isThisDevice={true}
              lastActive={words.activeNow}
              step={null}
              words={words}
            />
          </View>
        )}

        {otherDevices.map(function showDevice(device, place) {
          const isRuled = place > 0 || thisDevice != null
          let sheetName = 'device'

          if (asked?.deviceId == device.id) {
            sheetName = 'question'
          }

          return (
            <View
              key={device.id}
              role="listitem"
              style={isRuled && styles.ruled}
            >
              <CrossFade name={sheetName}>{showOtherDevice(device)}</CrossFade>

              {failedIds.includes(device.id) && (
                <Text style={styles.failed}>{words.notSignedOut}</Text>
              )}
            </View>
          )
        })}

        {otherDevices.length == 0 && (
          <Text style={[styles.note, styles.ruled]}>{words.noOthers}</Text>
        )}
      </View>
    )
  }

  function showAllOthers() {
    const question = words.othersQuestion(remainingCount)

    if (isAskingAboutAll) {
      return (
        <View style={styles.card}>
          <SignOutQuestion
            question={question}
            words={words}
            onCancel={takeBack}
            onSignOut={signOut.signOutOthers}
          />
        </View>
      )
    }

    let buttonStatus: ButtonStatus = 'idle'

    if (isLeavingAll) {
      buttonStatus = 'loading'
    }

    return (
      <StatusButton
        disabled={isSomeoneLeaving && isLeavingAll == false}
        entrance="none"
        label={words.signOutOthers}
        status={buttonStatus}
        variant="outline"
        onPress={function askAboutAll() {
          askAbout({ deviceId: null }, question)
        }}
      />
    )
  }

  return (
    <Entrance preset={entrance} style={[styles.whole, style]}>
      <Text accessibilityRole="header" style={styles.title}>
        {label ?? words.title}
      </Text>

      <CrossFade name={status}>
        {status == 'loading' && <LoadingDevices label={words.loading} />}

        {status == 'failed' && (
          <View style={[styles.card, styles.problem]}>
            <Text style={styles.problemWords}>{words.failed}</Text>
            {onRetry != null && (
              <Button
                entrance="none"
                label={words.tryAgain}
                size="sm"
                variant="outline"
                onPress={onRetry}
              />
            )}
          </View>
        )}

        {status == 'ready' && (
          <View {...pressParts} style={styles.parts}>
            {isEasyToMistake && (
              <Text style={styles.quietLine}>{words.thisDeviceUnknown}</Text>
            )}

            <View style={styles.card}>{showList()}</View>

            {canSignOutOthers() && (
              <CrossFade name={`others-${isAskingAboutAll}`}>
                {showAllOthers()}
              </CrossFade>
            )}

            {hasFailedForAll && (
              <Text style={styles.failedAll}>{words.othersNotSignedOut}</Text>
            )}

            {hasKnownPlace(devices) && (
              <Text style={styles.quietLine}>{words.placeNote}</Text>
            )}
          </View>
        )}
      </CrossFade>

      <Announcement words={spokenWords} />
    </Entrance>
  )
}

interface LoadingDevicesProps {
  label: string
}

function LoadingDevices({ label }: LoadingDevicesProps) {
  const styles = useStyles(createStyles)

  return (
    <View accessibilityLabel={label} role="status" style={styles.card}>
      {LOADING_NAME_WIDTHS.map(function showRow(nameWidth, place) {
        return (
          <View
            key={nameWidth}
            style={[styles.loadingRow, place > 0 && styles.ruled]}
          >
            <Skeleton entrance="none" style={styles.loadingPicture} />
            <View style={styles.loadingWords}>
              <Skeleton
                entrance="none"
                style={[styles.loadingLine, { width: nameWidth }]}
              />
              <Skeleton
                entrance="none"
                style={[styles.loadingLine, styles.loadingPlace]}
              />
            </View>
          </View>
        )
      })}
    </View>
  )
}

function readId({ id }: SignedInDevice): string {
  return id
}

const LOADING_NAME_WIDTHS = [132, 96, 148] as const

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    whole: {
      alignSelf: 'stretch',
    },
    title: {
      paddingBottom: 10,
      color: design.foreground,
      fontSize: design.bodySize,
      fontWeight: '600',
      letterSpacing: -0.2,
    },
    parts: {
      gap: 12,
    },
    card: {
      overflow: 'hidden',
      borderWidth: 1,
      borderColor: design.border,
      borderRadius: design.radiusExtraLarge,
      borderCurve: 'continuous',
      backgroundColor: design.card,
    },
    ruled: {
      borderTopWidth: 1,
      borderColor: design.border,
    },
    note: {
      paddingHorizontal: 12,
      paddingVertical: 18,
      color: design.mutedForeground,
      fontSize: design.labelSize,
    },
    quietLine: {
      color: design.mutedForeground,
      fontSize: 13,
      lineHeight: 18,
    },
    // Under the first letter of the name.
    failed: {
      paddingStart: 64,
      paddingEnd: 12,
      paddingBottom: 12,
      color: design.destructiveInk,
      fontSize: 13,
      lineHeight: 18,
    },
    failedAll: {
      color: design.destructiveInk,
      fontSize: 13,
      lineHeight: 18,
    },
    problem: {
      alignItems: 'flex-start',
      gap: 12,
      padding: 16,
    },
    problemWords: {
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '500',
    },
    loadingRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      padding: 12,
    },
    loadingPicture: {
      width: 40,
      height: 40,
      borderRadius: design.radiusLarge,
    },
    loadingWords: {
      gap: 8,
    },
    loadingLine: {
      height: 12,
    },
    loadingPlace: {
      width: 172,
    },
  })

  return styles
}

prepareStyles(createStyles)
