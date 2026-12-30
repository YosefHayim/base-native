import { useEffect, useState } from 'react'
import {
  Animated,
  Pressable,
  type PressableStateCallbackType,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import Svg, { Path, Rect } from 'react-native-svg'
import type { Design } from '../design/design'
import { prepareStyles, useDesign, useStyles } from '../design/design-provider'
import type { SharedWords, SomeWords } from '../design/language'
import { Announcement } from '../device/announcement'
import { type CopyForApp, copyText } from '../device/copy-text'
import { canUseNativeDriver } from '../device/native-driver'
import { useAnimatedValue } from '../hooks/use-animated-value'
import { useTimeScale } from '../hooks/use-reduced-motion'
import { useSharedWords } from '../hooks/use-words'
import { CheckMark } from '../icons/check-mark'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { Text } from '../words-and-labels/text'

export type CopyButtonVariant = 'words' | 'icon'
export type CopyButtonSize = 'sm' | 'md' | 'lg'

interface CopyButtonProps {
  text: string
  label?: string
  words?: SomeWords<Pick<SharedWords, 'copy' | 'copied'>>
  variant?: CopyButtonVariant
  size?: CopyButtonSize
  disabled?: boolean
  onCopy?: CopyForApp
  onCopyFailed?: () => void
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface CopyGlyphProps {
  isCopied: boolean
}

interface TwoSheetsProps {
  color: string
}

interface WidthHoldersProps {
  label: string
  copiedLabel: string
}

export function CopyButton({
  text,
  label,
  words: passedWords,
  variant = 'words',
  size = 'md',
  disabled = false,
  onCopy,
  onCopyFailed,
  style,
  entrance,
}: CopyButtonProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const words = useSharedWords({
    ...passedWords,
    copy: label ?? passedWords?.copy,
  })
  const [isCopied, setIsCopied] = useState(false)
  const [copyCount, setCopyCount] = useState(0)
  const shownLabel = pickShownLabel(isCopied, words.copy, words.copied)
  const plateLook = pickPlateLook(variant, size, styles)
  const plateHeight = readPlateHeight(size, design)

  useEffect(
    function goBackAfterAWhile() {
      if (copyCount == 0) {
        return
      }

      const copiedTimer = setTimeout(function showCopyAgain() {
        setIsCopied(false)
      }, COPIED_MILLISECONDS)

      return function stopWaiting() {
        clearTimeout(copiedTimer)
      }
    },
    [copyCount],
  )

  async function handlePress() {
    const didCopy = await copyText(text, onCopy)

    if (didCopy) {
      setIsCopied(true)
      setCopyCount(copyCount + 1)
      return
    }

    onCopyFailed?.()
  }

  function pickPressedLook({ pressed }: PressableStateCallbackType) {
    if (disabled) {
      return [plateLook, styles.disabled]
    }

    if (pressed) {
      return [plateLook, styles.pressed]
    }

    return plateLook
  }

  return (
    <Entrance preset={entrance} style={style}>
      <Pressable
        accessibilityLabel={shownLabel}
        accessibilityRole="button"
        aria-disabled={disabled}
        disabled={disabled}
        hitSlop={readTouchMargin(plateHeight)}
        onPress={handlePress}
        style={pickPressedLook}
      >
        <View style={styles.face}>
          <CopyGlyph isCopied={isCopied} />

          {variant == 'words' && (
            <Text numberOfLines={1} style={styles.label}>
              {shownLabel}
            </Text>
          )}
        </View>

        {variant == 'words' && (
          <WidthHolders copiedLabel={words.copied} label={words.copy} />
        )}
      </Pressable>

      <Announcement words={pickSpokenWords(isCopied, words.copied)} />
    </Entrance>
  )
}

function CopyGlyph({ isCopied }: CopyGlyphProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const timeScale = useTimeScale()
  const checkProgress = useAnimatedValue(HIDDEN)

  useEffect(
    function swapGlyphs() {
      const swap = Animated.timing(checkProgress, {
        toValue: readCheckProgress(isCopied),
        duration: SWAP_MILLISECONDS * timeScale,
        useNativeDriver: canUseNativeDriver(),
      })

      swap.start()

      return function stopSwap() {
        swap.stop()
      }
    },
    [checkProgress, isCopied, timeScale],
  )

  const sheetsOpacity = checkProgress.interpolate({
    inputRange: [HIDDEN, SHOWN],
    outputRange: [SHOWN, HIDDEN],
  })

  const checkScale = checkProgress.interpolate({
    inputRange: [HIDDEN, SHOWN],
    outputRange: [SMALL_CHECK_SCALE, 1],
  })

  const checkMotion = {
    opacity: checkProgress,
    transform: [{ scale: checkScale }],
  }

  return (
    <View style={styles.glyph}>
      <Animated.View style={{ opacity: sheetsOpacity }}>
        <TwoSheets color={design.foreground} />
      </Animated.View>

      <Animated.View style={[styles.check, checkMotion]}>
        <CheckMark color={design.primaryInk} />
      </Animated.View>
    </View>
  )
}

function TwoSheets({ color }: TwoSheetsProps) {
  return (
    <Svg fill="none" height={GLYPH_SIDE} viewBox="0 0 16 16" width={GLYPH_SIDE}>
      <Rect
        height="8.5"
        rx="2"
        stroke={color}
        strokeWidth={GLYPH_STROKE_WIDTH}
        width="8.5"
        x="5.5"
        y="5.5"
      />
      <Path
        d="M3.4 10.4A1.5 1.5 0 0 1 2 8.9V4a2 2 0 0 1 2-2h4.9a1.5 1.5 0 0 1 1.5 1.4"
        stroke={color}
        strokeLinecap="round"
        strokeWidth={GLYPH_STROKE_WIDTH}
      />
    </Svg>
  )
}

// Both words hold the width open, so the button keeps its size when they swap.
function WidthHolders({ label, copiedLabel }: WidthHoldersProps) {
  const styles = useStyles(createStyles)

  return (
    <View aria-hidden={true} style={styles.widthHolders}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.label}>{copiedLabel}</Text>
    </View>
  )
}

function readPlateHeight(size: CopyButtonSize, design: Design): number {
  switch (size) {
    case 'sm':
      return design.controlHeightSmall

    case 'md':
      return design.controlHeight

    case 'lg':
      return design.controlHeightLarge
  }
}

function pickShownLabel(
  isCopied: boolean,
  label: string,
  copiedLabel: string,
): string {
  if (isCopied) {
    return copiedLabel
  }

  return label
}

function pickSpokenWords(isCopied: boolean, copiedLabel: string): string {
  if (isCopied) {
    return copiedLabel
  }

  return ''
}

function readCheckProgress(isCopied: boolean): number {
  if (isCopied) {
    return SHOWN
  }

  return HIDDEN
}

function readTouchMargin(plateHeight: number): number {
  const missingHeight = COMFORTABLE_TOUCH_HEIGHT - plateHeight

  return Math.max(missingHeight / 2, 0)
}

const COPIED_MILLISECONDS = 2000
const SWAP_MILLISECONDS = 160
const HIDDEN = 0
const SHOWN = 1
const SMALL_CHECK_SCALE = 0.5
const GLYPH_SIDE = 16
const GLYPH_STROKE_WIDTH = 1.5
const COMFORTABLE_TOUCH_HEIGHT = 44

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    plate: {
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1,
      borderColor: design.border,
      borderRadius: design.radiusMedium,
      borderCurve: 'continuous',
      backgroundColor: design.background,
    },
    small: {
      height: design.controlHeightSmall,
      paddingHorizontal: design.buttonPaddingSmall,
    },
    medium: {
      height: design.controlHeight,
      paddingHorizontal: design.buttonPaddingHorizontal,
    },
    large: {
      height: design.controlHeightLarge,
      paddingHorizontal: design.buttonPaddingLarge,
    },
    iconOnly: {
      aspectRatio: 1,
      paddingHorizontal: 0,
      borderColor: design.transparent,
      backgroundColor: design.transparent,
    },
    pressed: {
      backgroundColor: design.accent,
      transform: [{ scale: 0.98 }],
    },
    disabled: {
      opacity: design.disabledOpacity,
    },
    face: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: design.actionGap,
    },
    glyph: {
      width: GLYPH_SIDE,
      height: GLYPH_SIDE,
    },
    check: {
      position: 'absolute',
      top: 0,
      start: 0,
    },
    label: {
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '500',
    },
    widthHolders: {
      height: 0,
      overflow: 'hidden',
      opacity: 0,
      paddingStart: GLYPH_SIDE + design.actionGap,
    },
  })

  return styles
}

type Styles = ReturnType<typeof createStyles>

function pickPlateLook(
  variant: CopyButtonVariant,
  size: CopyButtonSize,
  styles: Styles,
) {
  const sizeLook = pickSizeLook(size, styles)

  if (variant == 'icon') {
    return [styles.plate, sizeLook, styles.iconOnly]
  }

  return [styles.plate, sizeLook]
}

function pickSizeLook(size: CopyButtonSize, styles: Styles) {
  switch (size) {
    case 'sm':
      return styles.small

    case 'md':
      return styles.medium

    case 'lg':
      return styles.large
  }
}

prepareStyles(createStyles)
