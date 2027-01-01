import { useEffect, useState } from 'react'
import { Animated, Platform, Pressable, StyleSheet } from 'react-native'
import Svg, { Path, Rect } from 'react-native-svg'
import { design } from 'touchmade/design'
import { useAnimatedValue } from 'touchmade/parts/use-animated-value'

import { copiedComponents } from '@/support/copied-components'

// Big enough for a finger. The margin gives back the room it takes, so the box
// around it stays as small as its text.
const COPY_BUTTON_SIDE = 44
const COPY_BUTTON_MARGIN = -6
const COPY_ICON_SIDE = 16
const ICON_STROKE_WIDTH = 1.5

const canUseNativeDriver = Platform.OS != 'web'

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
  if (typeof host != 'object') {
    return false
  }

  if (host == null) {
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

  if (isRecord(navigatorHost) == false) {
    return false
  }

  const hasClipboard = 'clipboard' in navigatorHost

  if (hasClipboard == false) {
    return false
  }

  const clipboardHost = readField(navigatorHost, 'clipboard')

  if (isRecord(clipboardHost) == false) {
    return false
  }

  const writeText = readField(clipboardHost, 'writeText')

  if (typeof writeText != 'function') {
    return false
  }

  return true
}

export async function writeClipboardSample(sample: string): Promise<boolean> {
  if (Platform.OS != 'web') {
    return false
  }

  const host: object = globalThis

  if (isClipboardHost(host) == false) {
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

function bumpCopyCount(count: number) {
  return count + 1
}

function CopyGlyph() {
  return (
    <Svg
      aria-hidden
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
      aria-hidden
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
  const markProgress = useAnimatedValue(0)
  const [markPhase, setMarkPhase] = useState<MarkPhase>('idle')
  const [copyCount, setCopyCount] = useState(0)
  const buttonLabel = markPhase == 'shown' ? copiedLabel : label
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

        if (pendingHold != null) {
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

      if (didCopy == false) {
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
      style={styles.copyButton}
    >
      <Animated.View style={[styles.copyIcon, copyIconLook]}>
        <CopyGlyph />
      </Animated.View>

      <Animated.View style={[styles.copyIcon, markIconLook]}>
        <CheckGlyph />
      </Animated.View>
    </Pressable>
  )
}

const styles = StyleSheet.create({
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
