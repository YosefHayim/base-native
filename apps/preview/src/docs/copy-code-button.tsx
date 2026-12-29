import { useEffect, useState } from 'react'
import { Animated, Platform, Pressable, StyleSheet } from 'react-native'
import Svg, { Path, Rect } from 'react-native-svg'
import { design } from 'touchmade/design'

import { copiedComponents } from '@/support/copied-components'

// Big enough for a finger. The margin gives back the room it takes, so the box
// around it stays as small as its text.
const COPY_BUTTON_SIDE = 44
const COPY_BUTTON_MARGIN = -6
const COPY_ICON_SIDE = 16
const ICON_STROKE_WIDTH = 1.5

const isWeb = Platform.OS == 'web'
const canUseNativeDriver = isWeb == false

interface CopyCodeButtonProps {
  sample: string
  label: string
  copiedLabel: string
  onCopied?: () => void
}

interface ClipboardHost {
  navigator: {
    clipboard: {
      writeText: (sample: string) => Promise<void>
    }
  }
}

interface MarkFadeDone {
  finished: boolean
}

type MarkPhase = 'idle' | 'shown'

function isRecord(host: unknown): host is Record<string, unknown> {
  const isObject = typeof host == 'object'

  if (isObject == false) {
    return false
  }

  const isNull = host == null

  if (isNull) {
    return false
  }

  return true
}

function readField(record: Record<string, unknown>, field: string) {
  return record[field]
}

function isClipboardHost(host: object): host is ClipboardHost {
  const hasNavigator = 'navigator' in host

  if (hasNavigator == false) {
    return false
  }

  const navigatorHost = host.navigator
  const isNavigatorRecord = isRecord(navigatorHost)

  if (isNavigatorRecord == false) {
    return false
  }

  const hasClipboard = 'clipboard' in navigatorHost

  if (hasClipboard == false) {
    return false
  }

  const clipboardHost = readField(navigatorHost, 'clipboard')
  const isClipboardRecord = isRecord(clipboardHost)

  if (isClipboardRecord == false) {
    return false
  }

  const writeText = readField(clipboardHost, 'writeText')
  const canWrite = typeof writeText == 'function'

  if (canWrite == false) {
    return false
  }

  return true
}

export async function writeClipboardSample(sample: string): Promise<boolean> {
  const isBrowser = Platform.OS == 'web'

  if (isBrowser == false) {
    return false
  }

  const host: object = globalThis
  const canCopy = isClipboardHost(host)

  if (canCopy == false) {
    return false
  }

  try {
    await host.navigator.clipboard.writeText(sample)

    return true
  } catch (error) {
    console.error({ error })

    return false
  }
}

function createHiddenMark() {
  return new Animated.Value(0)
}

function bumpCopyCount(count: number) {
  return count + 1
}

function CopyGlyph() {
  return (
    <Svg
      fill="none"
      height={COPY_ICON_SIDE}
      viewBox="0 0 16 16"
      width={COPY_ICON_SIDE}
    >
      <Rect
        height="9"
        rx="1.5"
        stroke={design.foreground}
        strokeWidth={ICON_STROKE_WIDTH}
        width="9"
        x="5.5"
        y="5.5"
      />
      <Path
        d="M3.5 10.5h-1A1.5 1.5 0 0 1 1 9V3.5A1.5 1.5 0 0 1 2.5 2H8A1.5 1.5 0 0 1 9.5 3.5V4"
        stroke={design.foreground}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={ICON_STROKE_WIDTH}
      />
    </Svg>
  )
}

function CheckGlyph() {
  return (
    <Svg
      fill="none"
      height={COPY_ICON_SIDE}
      viewBox="0 0 16 16"
      width={COPY_ICON_SIDE}
    >
      <Path
        d="M3.2 8.4 6.4 11.6 12.8 4.4"
        stroke={design.foreground}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={ICON_STROKE_WIDTH}
      />
    </Svg>
  )
}

export function CopyCodeButton({
  sample,
  label,
  copiedLabel,
  onCopied,
}: CopyCodeButtonProps) {
  const [markProgress] = useState(createHiddenMark)
  const [markPhase, setMarkPhase] = useState<MarkPhase>('idle')
  const [copyCount, setCopyCount] = useState(0)
  const isShowingMark = markPhase == 'shown'
  const buttonLabel = isShowingMark ? copiedLabel : label
  const copyOpacity = markProgress.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 0],
  })
  const copyIconLook = { opacity: copyOpacity }
  const markIconLook = { opacity: markProgress }

  useEffect(
    function holdCopiedMark() {
      const isFirstRender = copyCount == 0

      if (isFirstRender) {
        return
      }

      const markFadeMilliseconds = 200
      const copiedHoldMilliseconds = 1600
      let holdTimer: ReturnType<typeof setTimeout> | null = null

      function finishMarkFade(done: MarkFadeDone) {
        const didFinish = done.finished

        if (didFinish == false) {
          return
        }

        setMarkPhase('idle')
      }

      function startMarkFadeOut() {
        const fadeOut = Animated.timing(markProgress, {
          duration: markFadeMilliseconds,
          toValue: 0,
          useNativeDriver: canUseNativeDriver,
        })

        fadeOut.start(finishMarkFade)
      }

      function startHold(done: MarkFadeDone) {
        const didFinish = done.finished

        if (didFinish == false) {
          return
        }

        holdTimer = setTimeout(startMarkFadeOut, copiedHoldMilliseconds)
      }

      const fadeIn = Animated.timing(markProgress, {
        duration: markFadeMilliseconds,
        toValue: 1,
        useNativeDriver: canUseNativeDriver,
      })

      fadeIn.start(startHold)

      return function clearCopiedHold() {
        const pendingHold = holdTimer
        const isWaiting = pendingHold != null

        if (isWaiting) {
          clearTimeout(pendingHold)
        }

        markProgress.stopAnimation()
      }
    },
    [copyCount, markProgress],
  )

  async function handleCopyPress() {
    try {
      const didCopy = await writeClipboardSample(sample)
      const isFailed = didCopy == false

      if (isFailed) {
        return
      }

      setMarkPhase('shown')
      setCopyCount(bumpCopyCount)
      copiedComponents.note(window.location.pathname)
      onCopied?.()
    } catch (error) {
      console.error({ error })
    }
  }

  return (
    <Pressable
      accessibilityLabel={buttonLabel}
      accessibilityRole="button"
      onPress={handleCopyPress}
      style={looks.copyButton}
    >
      <Animated.View style={[looks.copyIcon, copyIconLook]}>
        <CopyGlyph />
      </Animated.View>

      <Animated.View style={[looks.copyIcon, markIconLook]}>
        <CheckGlyph />
      </Animated.View>
    </Pressable>
  )
}

const looks = StyleSheet.create({
  copyButton: {
    width: COPY_BUTTON_SIDE,
    height: COPY_BUTTON_SIDE,
    margin: COPY_BUTTON_MARGIN,
    alignItems: 'center',
    justifyContent: 'center',
  },
  copyIcon: {
    position: 'absolute',
  },
})
