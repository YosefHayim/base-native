import { createContext, type ReactNode, useContext, useState } from 'react'
import {
  Animated,
  type LayoutChangeEvent,
  Pressable,
  type PressableStateCallbackType,
  type StyleProp,
  View,
  type ViewStyle,
} from 'react-native'

import { useDesign } from '../design/design-provider'
import type { SomeWords } from '../design/language'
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
  englishSocialButtonWords,
  pickShownWidth,
  type SocialButtonWords,
  SocialWords,
  usePhoneDirection,
  type WordsWidths,
} from './social-button-words'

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

export interface SocialButtonProps {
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

interface SocialButtonMeasures {
  lineWidth: number
  logoSide: number
  spaceBeforeLogo: number
  spaceAfterLogo: number
}

interface SocialButtonPlateProps extends SocialButtonProps {
  children: ReactNode
  heights: Record<SocialButtonSize, number>
  measures: SocialButtonMeasures
  placeStyle: StyleProp<ViewStyle>
  plateStyle: StyleProp<ViewStyle>
  pressedStyle: StyleProp<ViewStyle>
  disabledStyle: StyleProp<ViewStyle>
}

interface SharedPlate {
  platform: SocialPlatform
  side: number
  measures: SocialButtonMeasures
  hasWords: boolean
  hasLight: boolean
  shownStatus: SocialButtonStatus
  logoColor: string | null
  ink: string
  wordsRoom: number
  titleSize: number
  words: Parameters<typeof SocialWords>[0]['words']
  onMeasure: (measured: Partial<WordsWidths>) => void
}

const Plate = createContext<SharedPlate | null>(null)

function usePlate() {
  const plate = useContext(Plate)

  if (plate == null) {
    throw new Error('This part belongs inside a SocialButtonPlate.')
  }

  return plate
}

export function SocialButtonPlate({
  children,
  heights,
  measures,
  placeStyle,
  plateStyle,
  pressedStyle,
  disabledStyle,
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
}: SocialButtonPlateProps) {
  const design = useDesign()
  const phoneDirection = usePhoneDirection()
  const shownStatus = useShownStatus(status)
  const [plateWidth, setPlateWidth] = useState(0)
  const [widths, setWidths] = useState(UNMEASURED_WIDTHS)
  const spokenWords = useWords(
    'socialButton',
    englishSocialButtonWords,
    passedWords,
  )
  const colors = pickSocialColors({ platform, variant, design })
  const side = heights[size]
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
    logoColumn =
      measures.spaceBeforeLogo + measures.logoSide + measures.spaceAfterLogo
    plateSize = {
      minWidth: sizes.smallestWidth,
      paddingEnd: sizes.spaceAfterWords - measures.lineWidth,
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
      plateStyle,
      phoneDirection,
      {
        height: side,
        borderColor: colors.border,
        backgroundColor: colors.plate,
      },
      plateSize,
      pressed && canPressAgain(status) && pressedStyle,
      disabled && disabledStyle,
    ]
  }

  const sharedPlate = {
    platform,
    side,
    measures,
    hasWords,
    hasLight: glow != 'none',
    shownStatus,
    logoColor: colors.logo,
    ink: colors.ink,
    wordsRoom,
    titleSize: sizes.title,
    words,
    onMeasure: rememberWidths,
  }

  return (
    <Entrance preset={entrance} style={[placeStyle, style]}>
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
          <Plate.Provider value={sharedPlate}>{children}</Plate.Provider>
        </FailureShake>
      </Pressable>

      <Announcement words={statusWords} />
    </Entrance>
  )
}

interface SocialButtonLogoProps {
  style: StyleProp<ViewStyle>
  // Added when words stand beside the logo.
  besideWordsStyle: StyleProp<ViewStyle>
}

export function SocialButtonLogo({
  style,
  besideWordsStyle,
}: SocialButtonLogoProps) {
  const plate = usePlate()
  const innerSide = plate.side - plate.measures.lineWidth * 2

  return (
    <View
      style={[
        style,
        { width: innerSide, height: innerSide },
        plate.hasWords && besideWordsStyle,
      ]}
    >
      <Logo
        color={plate.logoColor}
        isShown={plate.shownStatus != 'done'}
        platform={plate.platform}
        side={plate.measures.logoSide}
      />
      <DoneCheck
        hasLight={plate.hasLight}
        ink={plate.ink}
        isShown={plate.shownStatus == 'done'}
      />
    </View>
  )
}

export function SocialButtonTitle() {
  const plate = usePlate()

  return (
    <SocialWords
      color={plate.ink}
      room={plate.wordsRoom}
      shownStatus={plate.shownStatus}
      titleSize={plate.titleSize}
      words={plate.words}
      onMeasure={plate.onMeasure}
    />
  )
}

interface LogoProps {
  platform: SocialPlatform
  // Null keeps the colors of the company.
  color: string | null
  side: number
  isShown: boolean
}

function Logo({ platform, color, side, isShown }: LogoProps) {
  const { opacity } = useFade(isShown)

  return (
    <Animated.View style={{ opacity }}>
      {color == null && (
        <BrandIcon height={side} name={platform} width={side} />
      )}
      {color != null && (
        <BrandIcon color={color} height={side} name={platform} width={side} />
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

function readTouchMargin(side: number): number {
  const missingSide = COMFORTABLE_TOUCH_SIDE - side

  return Math.max(missingSide / 2, 0)
}

// Names nothing, so every loading effect keeps its own.
const USUAL_GLOW: AskedGlow = {}

const COMFORTABLE_TOUCH_SIDE = 44
const UNMEASURED_WIDTHS: WordsWidths = {
  label: 0,
  loading: 0,
  done: 0,
  failed: 0,
}
