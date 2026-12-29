// Follows the open source component of Untitled UI under the MIT License.
// Copyright (c) 2025 Untitled UI. Keep this note and the full license with it:
// https://github.com/touchmade/touchmade/blob/main/packages/ui/licenses/untitled-ui.txt
import { type ReactNode, useState } from 'react'
import {
  Animated,
  type LayoutChangeEvent,
  Pressable,
  type StyleProp,
  StyleSheet,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareLooks, useDesign, useLooks } from '../design/design-provider'
import type { SharedWords } from '../design/language'
import { Announcement } from '../device/announcement'
import { useWords } from '../hooks/use-words'
import { BrandIcon, type BrandIconName } from '../icons/brand-icon'
import { readBrandIconDefinition } from '../icons/brand-icon-registry'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { DoneAnswer, FailureRing, FailureShake } from './social-button-answer'
import type { LoadingPaint } from './social-button-light'
import { readBrandLights } from './social-button-lights'
import { LoadingLayer, pickPlatformEffect } from './social-button-loading'
import { canPressAgain, useFade, useShownStatus } from './social-button-status'
import {
  pickShownWidth,
  SocialWords,
  useContentPlace,
  type WordsWidths,
} from './social-button-words'

const SOCIAL_ICON_SIDE = 20

// Marks that nobody signs in with: stores, package managers and assistants.
export type SocialPlatform = Exclude<
  BrandIconName,
  | 'appgallery'
  | 'bolt'
  | 'bun'
  | 'chatgpt'
  | 'claude'
  | 'copilot'
  | 'cursor'
  | 'deepseek'
  | 'galaxy-store'
  | 'gemini'
  | 'google-play'
  | 'grok'
  | 'kimi'
  | 'lovable'
  | 'meta-ai'
  | 'mistral'
  | 'npm'
  | 'perplexity'
  | 'pnpm'
  | 'qwen'
  | 'v0'
  | 'vscode'
  | 'yarn'
>

export type SocialButtonVariant = 'brand' | 'color' | 'gray'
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

interface SocialButtonWords extends Pick<SharedWords, 'loading'> {
  finished: string
  failed: string
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    socialButton: SocialButtonWords
  }
}

const englishWords = {
  // Only heard, with a screen reader.
  finished: 'Done',
  failed: 'That didn’t work',
}

interface SocialMarkProps {
  color: string | null
  platform: SocialPlatform
}

interface SocialFaceProps {
  pressed: boolean
}

interface SocialButtonProps {
  platform: SocialPlatform
  label?: string
  variant?: SocialButtonVariant
  size?: SocialButtonSize
  status?: SocialButtonStatus
  loadingEffect?: SocialButtonLoadingEffect
  loadingLabel?: string
  doneLabel?: string
  failedLabel?: string
  disabled?: boolean
  onPress?: () => void
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

function SocialMark({ color, platform }: SocialMarkProps): ReactNode {
  const markColor = color == null ? {} : { color }

  return (
    <BrandIcon
      height={SOCIAL_ICON_SIDE}
      name={platform}
      width={SOCIAL_ICON_SIDE}
      {...markColor}
    />
  )
}

export function SocialButton({
  disabled: isDisabled = false,
  doneLabel,
  failedLabel,
  label,
  loadingEffect,
  loadingLabel,
  onPress,
  platform,
  size = 'lg',
  status = 'idle',
  variant = 'brand',
  style,
  entrance,
}: SocialButtonProps) {
  const looks = useLooks(describeLooks)
  const design = useDesign()
  const shownStatus = useShownStatus(status)
  const content = useFade(shownStatus != 'done')
  const isPressable = canPressAgain(status)
  const name = label ?? readBrandIconDefinition(platform).title

  const spokenWords = useWords('socialButton', englishWords, {
    finished: doneLabel,
    failed: failedLabel,
    loading: loadingLabel,
  })
  const statusWords = pickStatusWords(shownStatus, spokenWords)

  const side = readControlSide(size, design)
  const shownLabel = label ?? null
  const isIconOnly = shownLabel == null
  const plateColor = readPlateColor(platform, variant, design)
  const wordsColor = readWordsColor(platform, variant, design)
  const borderColor = readBorderColor(platform, variant, design)
  const markColor = readMarkColor(platform, variant, design)
  const plateLook = {
    backgroundColor: plateColor,
    borderColor,
    height: side,
    opacity: readPlateOpacity(isDisabled, design),
    paddingHorizontal: readHorizontalPadding(isIconOnly, design),
  }
  const sizedLook = isIconOnly ? { ...plateLook, width: side } : plateLook

  const [plateWidth, setPlateWidth] = useState(0)
  const [widths, setWidths] = useState(UNMEASURED_WIDTHS)
  const words = { label: shownLabel, loadingLabel, failedLabel }
  const shownWidth = pickShownWidth({ words, widths, shownStatus })
  const contentPlace = useContentPlace(shownWidth, widths.label)
  const besideWords = SOCIAL_ICON_SIDE + design.actionGap
  const plateEdges = 2 * (design.fieldPaddingHorizontal + PLATE_BORDER)
  const wordsRoom = Math.max(0, plateWidth - plateEdges - besideWords)
  const contentWidth = measureContent(shownWidth, besideWords)

  function measurePlate(event: LayoutChangeEvent) {
    setPlateWidth(event.nativeEvent.layout.width)
  }

  function rememberWidths(measured: Partial<WordsWidths>) {
    setWidths(function addMeasured(widthsBefore) {
      return { ...widthsBefore, ...measured }
    })
  }

  function handlePress() {
    if (onPress == null || isPressable == false) {
      return
    }

    onPress()
  }

  function pickPressedLook({ pressed }: SocialFaceProps) {
    if (pressed && isPressable) {
      return [looks.plate, sizedLook, looks.pressed]
    }

    return [looks.plate, sizedLook]
  }

  const squareSize = { height: side, width: side }
  const lineSize = { height: side }
  const isSquare = isIconOnly
  const entranceSize = isSquare ? squareSize : lineSize

  return (
    <Entrance preset={entrance} style={[entranceSize, style]}>
      <Pressable
        accessibilityLabel={nameButton(name, statusWords)}
        accessibilityRole="button"
        aria-busy={status == 'loading'}
        aria-disabled={isDisabled || isPressable == false}
        disabled={isDisabled}
        style={pickPressedLook}
        onLayout={measurePlate}
        onPress={handlePress}
      >
        <LoadingLayer
          contentWidth={contentWidth}
          effect={loadingEffect ?? pickPlatformEffect(platform)}
          isShown={shownStatus == 'loading'}
          paint={pickLoadingPaint(platform, variant, design)}
          radius={design.radiusMedium}
        />

        <FailureRing
          isShown={shownStatus == 'failed'}
          radius={design.radiusMedium}
        />

        <FailureShake hasFailed={shownStatus == 'failed'}>
          <Animated.View
            style={[looks.content, { opacity: content.opacity }, contentPlace]}
          >
            {/* An iPhone paints a logo black when it loses its own colors, so
                another color gets a new logo. */}
            <SocialMark color={markColor} key={markColor} platform={platform} />
            <SocialWords
              color={wordsColor}
              room={wordsRoom}
              shownStatus={shownStatus}
              words={words}
              onMeasure={rememberWidths}
            />
          </Animated.View>
        </FailureShake>

        <DoneAnswer
          ink={wordsColor}
          isShown={shownStatus == 'done'}
          label={pickDoneWords(shownLabel, doneLabel)}
        />
      </Pressable>

      <Announcement words={statusWords} />
    </Entrance>
  )
}

const PLATE_BORDER = 1
const UNMEASURED_WIDTHS: WordsWidths = { label: 0, loading: 0, failed: 0 }

function measureContent(wordsWidth: number, besideWords: number): number {
  if (wordsWidth == 0) {
    return SOCIAL_ICON_SIDE
  }

  return besideWords + wordsWidth
}

function pickStatusWords(
  shownStatus: SocialButtonStatus,
  words: SocialButtonWords,
): string {
  switch (shownStatus) {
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

// A button with only a logo has no room for words.
function pickDoneWords(
  label: string | null,
  doneLabel: string | undefined,
): string | null {
  if (label == null) {
    return null
  }

  return doneLabel ?? null
}

function pickLoadingPaint(
  platform: SocialPlatform,
  variant: SocialButtonVariant,
  design: Design,
): LoadingPaint {
  const ink = readWordsColor(platform, variant, design)

  const paint = {
    plate: readPlateColor(platform, variant, design),
    border: readBorderColor(platform, variant, design),
    ink,
    lights: readBrandLights(platform) ?? ([design.foreground] as const),
  }

  if (variant != 'brand') {
    const brandShade = readColorInk(platform, design)

    return { ...paint, shade: brandShade, accent: brandShade }
  }

  const isNeutralPlate = platform == 'google' || readIsForegroundPlate(platform)

  if (isNeutralPlate) {
    return { ...paint, shade: ink, accent: ink }
  }

  // White words on a brand color are easier to read when it gets darker.
  return { ...paint, shade: BRAND_PLATE_SHADE, accent: ink }
}

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    plate: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: design.actionGap,
      borderWidth: PLATE_BORDER,
      borderRadius: design.radiusMedium,
    },
    content: {
      flexDirection: 'row',
      flexShrink: 1,
      alignItems: 'center',
      justifyContent: 'center',
      gap: design.actionGap,
    },
    pressed: {
      opacity: 0.85,
      transform: [{ scale: 0.98 }],
    },
  })

  return looks
}

// A brand colour is the same in light and dark, so its ink must be too.
const BRAND_PLATE_INK = '#ffffff'
const BRAND_PLATE_SHADE = '#000000'

function readBrandInk(platform: SocialPlatform, design: Design): string {
  if (readIsForegroundPlate(platform)) {
    return design.background
  }

  return BRAND_PLATE_INK
}

export function listSocialPlatforms(): readonly SocialPlatform[] {
  return SOCIAL_PLATFORMS
}

function readControlSide(size: SocialButtonSize, design: Design): number {
  switch (size) {
    case 'md':
      return design.controlHeight

    case 'lg':
      return design.controlHeightLarge
  }
}

function readIsForegroundInk(platform: SocialPlatform): boolean {
  switch (platform) {
    case 'apple':
    case 'twitter':
    case 'figma':
    case 'github':
    case 'microsoft':
    case 'notion':
    case 'amazon':
    case 'tiktok':
      return true

    case 'google':
    case 'facebook':
    case 'dribble':
    case 'discord':
    case 'slack':
    case 'linkedin':
    case 'gitlab':
    case 'twitch':
    case 'spotify':
    case 'dropbox':
    case 'reddit':
    case 'line':
    case 'zoom':
      return false
  }
}

function readIsForegroundPlate(platform: SocialPlatform): boolean {
  switch (platform) {
    case 'apple':
    case 'twitter':
    case 'figma':
    case 'github':
    case 'microsoft':
    case 'slack':
    case 'notion':
    case 'amazon':
    case 'tiktok':
      return true

    case 'google':
    case 'facebook':
    case 'dribble':
    case 'discord':
    case 'linkedin':
    case 'gitlab':
    case 'twitch':
    case 'spotify':
    case 'dropbox':
    case 'reddit':
    case 'line':
    case 'zoom':
      return false
  }
}

function readBrandColor(platform: SocialPlatform): string {
  const definition = readBrandIconDefinition(platform)

  return definition.color
}

function readColorInk(platform: SocialPlatform, design: Design): string {
  const isForeground = readIsForegroundInk(platform)

  if (isForeground) {
    return design.foreground
  }

  return readBrandColor(platform)
}

function readIsColorfulPlatform(platform: SocialPlatform): boolean {
  switch (platform) {
    case 'google':
    case 'figma':
    case 'facebook':
    case 'dribble':
    case 'microsoft':
    case 'discord':
    case 'slack':
    case 'linkedin':
    case 'gitlab':
    case 'twitch':
    case 'spotify':
    case 'dropbox':
    case 'reddit':
    case 'amazon':
    case 'line':
    case 'tiktok':
    case 'zoom':
      return true

    case 'apple':
    case 'twitter':
    case 'github':
    case 'notion':
      return false
  }
}

function readMarkColor(
  platform: SocialPlatform,
  tone: SocialButtonVariant,
  design: Design,
): string | null {
  switch (tone) {
    case 'gray':
      return design.mutedForeground

    case 'brand': {
      const isGoogle = platform == 'google'

      if (isGoogle) {
        return null
      }

      return readBrandInk(platform, design)
    }

    case 'color': {
      const isColorful = readIsColorfulPlatform(platform)

      if (isColorful) {
        return null
      }

      return readColorInk(platform, design)
    }
  }
}

function readBrandPlate(platform: SocialPlatform, design: Design): string {
  const isForeground = readIsForegroundPlate(platform)

  if (isForeground) {
    return design.foreground
  }

  const isGoogle = platform == 'google'

  if (isGoogle) {
    return design.secondary
  }

  return readBrandColor(platform)
}

function readPlateColor(
  platform: SocialPlatform,
  tone: SocialButtonVariant,
  design: Design,
): string {
  switch (tone) {
    case 'brand':
      return readBrandPlate(platform, design)

    case 'color':
      return design.background

    case 'gray':
      return design.background
  }
}

function readWordsColor(
  platform: SocialPlatform,
  tone: SocialButtonVariant,
  design: Design,
): string {
  const isBrand = tone == 'brand'

  if (isBrand == false) {
    return design.foreground
  }

  const isGoogle = platform == 'google'

  if (isGoogle) {
    return design.foreground
  }

  return readBrandInk(platform, design)
}

function readPlateOpacity(isDisabled: boolean, design: Design): number {
  if (isDisabled) {
    return design.disabledOpacity
  }

  const fullOpacity = 1

  return fullOpacity
}

function readHorizontalPadding(isIconOnly: boolean, design: Design): number {
  if (isIconOnly) {
    const noPadding = 0

    return noPadding
  }

  return design.fieldPaddingHorizontal
}

function readBorderColor(
  platform: SocialPlatform,
  tone: SocialButtonVariant,
  design: Design,
): string {
  const isBrand = tone == 'brand'

  if (isBrand == false) {
    return design.border
  }

  const isGoogle = platform == 'google'

  if (isGoogle) {
    return design.border
  }

  return readBrandPlate(platform, design)
}

const SOCIAL_PLATFORMS = [
  'google',
  'facebook',
  'apple',
  'twitter',
  'figma',
  'dribble',
  'github',
  'microsoft',
  'discord',
  'slack',
  'linkedin',
  'gitlab',
  'twitch',
  'spotify',
  'dropbox',
  'reddit',
  'notion',
  'amazon',
  'line',
  'tiktok',
  'zoom',
] as const satisfies readonly SocialPlatform[]

prepareLooks(describeLooks)
