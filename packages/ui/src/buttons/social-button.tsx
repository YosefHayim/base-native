import { useState } from 'react'
import {
  Animated,
  type LayoutChangeEvent,
  Pressable,
  type PressableStateCallbackType,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareStyles, useDesign, useStyles } from '../design/design-provider'
import type { SharedWords, SomeWords } from '../design/language'
import { Announcement } from '../device/announcement'
import { useWords } from '../hooks/use-words'
import { BrandIcon } from '../icons/brand-icon'
import { readBrandIconDefinition } from '../icons/brand-icon-registry'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { DoneCheck, FailureRing, FailureShake } from './social-button-answer'
import {
  pickLoadingPaint,
  pickSocialColors,
  type SocialButtonVariant,
} from './social-button-colors'
import type { AskedGlow } from './social-button-glow'
import { LoadingLayer, pickPlatformEffect } from './social-button-loading'
import type { SocialPlatform } from './social-button-platforms'
import { pickSocialSizes } from './social-button-sizes'
import { canPressAgain, useFade, useShownStatus } from './social-button-status'
import {
  pickShownWidth,
  SocialWords,
  usePhoneDirection,
  type WordsWidths,
} from './social-button-words'

export type { SocialButtonVariant } from './social-button-colors'
export type { SocialButtonGlow } from './social-button-glow'
export {
  listSocialPlatforms,
  type SocialPlatform,
} from './social-button-platforms'

export type SocialButtonSize = 'md' | 'lg'
export type SocialButtonStatus = 'idle' | 'loading' | 'done' | 'failed'
export type SocialButtonLoadingEffect =
  | 'edge'
  | 'glass'
  | 'squares'
  | 'bars'
  | 'tiles'
  | 'voice'
  | 'cursor'
  | 'relay'
  | 'beams'
  | 'quiet'

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    socialButton: SocialButtonWords
  }
}

interface SocialButtonWords extends Pick<SharedWords, 'loading'> {
  finished: string
  failed: string
}

const englishWords = {
  // Only heard, with a screen reader.
  finished: 'Done',
  failed: 'That didn’t work',
}

interface SocialButtonProps {
  platform: SocialPlatform
  label?: string
  variant?: SocialButtonVariant
  size?: SocialButtonSize
  status?: SocialButtonStatus
  loadingEffect?: SocialButtonLoadingEffect
  glow?: AskedGlow
  words?: SomeWords<SocialButtonWords>
  disabled?: boolean
  onPress?: () => void
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface LogoProps {
  platform: SocialPlatform
  // Null keeps the colors of the company.
  color: string | null
  isShown: boolean
}

// The logo has a place of its own at the start, and the words begin beside it. So under each other, all logos stand on one line and all words on another.
export function SocialButton({
  platform,
  label,
  variant = 'brand',
  size = 'lg',
  status = 'idle',
  loadingEffect = pickPlatformEffect(platform),
  glow = USUAL_GLOW,
  words: passedWords,
  disabled = false,
  onPress,
  style,
  entrance,
}: SocialButtonProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const phoneDirection = usePhoneDirection()
  const shownStatus = useShownStatus(status)
  const [plateWidth, setPlateWidth] = useState(0)
  const [widths, setWidths] = useState(UNMEASURED_WIDTHS)
  const spokenWords = useWords('socialButton', englishWords, passedWords)
  const colors = pickSocialColors({ platform, variant, design })
  const side = readControlSide(size, design)
  const sizes = pickSocialSizes({ platform, height: side, design })
  const hasWords = label != null
  const words = {
    label: label ?? null,
    loadingLabel: passedWords?.loading,
    doneLabel: passedWords?.finished,
    failedLabel: passedWords?.failed,
  }
  const shownWidth = pickShownWidth({ words, widths, shownStatus })
  let logoColumn = side
  let plateSize: ViewStyle = { width: side }

  if (hasWords) {
    logoColumn = SPACE_BEFORE_LOGO + LOGO_SIDE + SPACE_AFTER_LOGO
    plateSize = {
      minWidth: sizes.smallestWidth,
      paddingEnd: sizes.spaceAfterWords - LINE_WIDTH,
    }
  }

  const wordsRoom = plateWidth - logoColumn - sizes.spaceAfterWords
  const name = label ?? readBrandIconDefinition(platform).title
  const statusWords = pickStatusWords(shownStatus, spokenWords)

  function measurePlate(event: LayoutChangeEvent) {
    setPlateWidth(event.nativeEvent.layout.width)
  }

  function rememberWidths(measured: Partial<WordsWidths>) {
    setWidths(function joinWidths(knownWidths) {
      return { ...knownWidths, ...measured }
    })
  }

  // A button that waits keeps the keyboard's focus, so it isn't disabled.
  function handlePress() {
    if (canPressAgain(status)) {
      onPress?.()
    }
  }

  function pickPlateLook({ pressed }: PressableStateCallbackType) {
    return [
      styles.plate,
      phoneDirection,
      {
        height: side,
        borderColor: colors.border,
        backgroundColor: colors.plate,
      },
      plateSize,
      pressed && canPressAgain(status) && styles.pressed,
      disabled && styles.disabled,
    ]
  }

  return (
    <Entrance preset={entrance} style={[styles.place, style]}>
      <Pressable
        accessibilityLabel={nameButton(name, statusWords)}
        accessibilityRole="button"
        aria-disabled={disabled}
        aria-busy={shownStatus == 'loading'}
        disabled={disabled}
        hitSlop={readTouchMargin(side)}
        onLayout={measurePlate}
        onPress={handlePress}
        style={pickPlateLook}
      >
        <LoadingLayer
          contentWidth={logoColumn + shownWidth}
          effect={loadingEffect}
          glow={glow}
          isShown={shownStatus == 'loading'}
          paint={pickLoadingPaint({ platform, variant, design })}
          radius={design.radiusMedium}
        />
        <FailureRing
          isShown={shownStatus == 'failed'}
          radius={design.radiusMedium}
        />

        <FailureShake hasFailed={shownStatus == 'failed'}>
          <View
            style={[
              styles.logoSquare,
              { width: side - LINE_WIDTH * 2, height: side - LINE_WIDTH * 2 },
              hasWords && styles.logoColumn,
            ]}
          >
            <Logo
              color={colors.logo}
              isShown={shownStatus != 'done'}
              platform={platform}
            />
            <DoneCheck
              hasLight={glow != 'none'}
              ink={colors.ink}
              isShown={shownStatus == 'done'}
            />
          </View>

          <SocialWords
            color={colors.ink}
            room={wordsRoom}
            shownStatus={shownStatus}
            titleSize={sizes.title}
            words={words}
            onMeasure={rememberWidths}
          />
        </FailureShake>
      </Pressable>

      <Announcement words={statusWords} />
    </Entrance>
  )
}

function Logo({ platform, color, isShown }: LogoProps) {
  const { opacity } = useFade(isShown)

  return (
    <Animated.View style={{ opacity }}>
      {color == null && (
        <BrandIcon height={LOGO_SIDE} name={platform} width={LOGO_SIDE} />
      )}
      {color != null && (
        <BrandIcon
          color={color}
          height={LOGO_SIDE}
          name={platform}
          width={LOGO_SIDE}
        />
      )}
    </Animated.View>
  )
}

function pickStatusWords(
  status: SocialButtonStatus,
  words: SocialButtonWords,
): string {
  switch (status) {
    case 'idle':
      return ''

    case 'loading':
      return words.loading

    case 'done':
      return words.finished

    case 'failed':
      return words.failed
  }
}

function nameButton(name: string, statusWords: string): string {
  if (statusWords == '') {
    return name
  }

  return `${name}, ${statusWords}`
}

function readControlSide(size: SocialButtonSize, design: Design): number {
  switch (size) {
    case 'md':
      return design.controlHeight

    case 'lg':
      return design.controlHeightLarge
  }
}

function readTouchMargin(side: number): number {
  const missingSide = COMFORTABLE_TOUCH_SIDE - side

  return Math.max(missingSide / 2, 0)
}

// Names nothing, so every loading effect keeps its own.
const USUAL_GLOW: AskedGlow = {}

const LOGO_SIDE = 20
const LINE_WIDTH = 1

// Google's own numbers: https://developers.google.com/identity/branding-guidelines
const SPACE_BEFORE_LOGO = 12
const SPACE_AFTER_LOGO = 10
const COMFORTABLE_TOUCH_SIDE = 44
const UNMEASURED_WIDTHS: WordsWidths = {
  label: 0,
  loading: 0,
  done: 0,
  failed: 0,
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    place: {
      maxWidth: '100%',
    },
    plate: {
      flexDirection: 'row',
      alignItems: 'center',
      borderWidth: LINE_WIDTH,
      borderRadius: design.radiusMedium,
    },
    pressed: {
      opacity: 0.85,
      transform: [{ scale: 0.98 }],
    },
    disabled: {
      opacity: design.disabledOpacity,
    },
    logoSquare: {
      flexShrink: 0,
      alignItems: 'center',
      justifyContent: 'center',
    },
    logoColumn: {
      width: 'auto',
      paddingStart: SPACE_BEFORE_LOGO - LINE_WIDTH,
      paddingEnd: SPACE_AFTER_LOGO,
    },
  })

  return styles
}

prepareStyles(createStyles)
