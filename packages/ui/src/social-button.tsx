import type { ReactNode } from 'react'
import { Pressable, StyleSheet, Text } from 'react-native'

import { BrandIcon, type BrandIconName } from './brand-icon'
import { readBrandIconDefinition } from './brand-icon-registry'
import { Entrance, type EntrancePreset } from './entrance'
import { theme } from './theme'

const SOCIAL_ICON_SIDE = 20

export type SocialPlatform = Exclude<BrandIconName, 'google-play'>

export type SocialTone = 'brand' | 'color' | 'gray'
export type SocialButtonSize = 'm' | 'l'

interface SocialMarkProps {
  color: string | null
  platform: SocialPlatform
}

interface SocialFaceProps {
  pressed: boolean
}

interface SocialLabelProps {
  color: string
  label: string | null
}

interface SocialButtonProps {
  platform: SocialPlatform
  label?: string
  tone?: SocialTone
  size?: SocialButtonSize
  isDisabled?: boolean
  onPress?: () => void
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

function SocialLabel({ color, label }: SocialLabelProps) {
  const isMissing = label == null

  if (isMissing) {
    return null
  }

  return (
    <Text numberOfLines={1} style={[looks.words, { color }]}>
      {label}
    </Text>
  )
}

export function SocialButton({
  isDisabled = false,
  label,
  onPress,
  platform,
  size = 'l',
  tone = 'brand',
  entrance = 'rise',
}: SocialButtonProps) {
  const side = readControlSide(size)
  const shownLabel = label ?? null
  const isIconOnly = shownLabel == null
  const plateColor = readPlateColor(platform, tone)
  const wordsColor = readWordsColor(platform, tone)
  const borderColor = readBorderColor(platform, tone)
  const markColor = readMarkColor(platform, tone)
  const plateLook = {
    backgroundColor: plateColor,
    borderColor,
    height: side,
    opacity: readPlateOpacity(isDisabled),
    paddingHorizontal: readHorizontalPadding(isIconOnly),
  }
  const sizedLook = isIconOnly ? { ...plateLook, width: side } : plateLook

  function handlePress() {
    const isMissing = onPress == null

    if (isMissing) {
      return
    }

    onPress()
  }

  function pickPressedLook({ pressed }: SocialFaceProps) {
    if (pressed) {
      return [looks.plate, sizedLook, looks.pressed]
    }

    return [looks.plate, sizedLook]
  }

  const squareSize = { height: side, width: side }
  const lineSize = { height: side }
  const isSquare = isIconOnly
  const entranceSize = isSquare ? squareSize : lineSize

  return (
    <Entrance preset={entrance} style={entranceSize}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ disabled: isDisabled }}
        disabled={isDisabled}
        style={pickPressedLook}
        onPress={handlePress}
      >
        <SocialMark color={markColor} platform={platform} />
        <SocialLabel color={wordsColor} label={shownLabel} />
      </Pressable>
    </Entrance>
  )
}

const looks = StyleSheet.create({
  plate: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.actionGap,
    borderWidth: 1,
    borderRadius: theme.radiusMedium,
  },
  words: {
    fontSize: theme.labelSize,
    flexShrink: 1,
    fontWeight: '600',
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },
})

// A brand colour is the same in light and dark, so its ink must be too.
const BRAND_PLATE_INK = '#ffffff'

function readBrandInk(platform: SocialPlatform): string {
  if (readIsForegroundPlate(platform)) {
    return theme.primaryForeground
  }

  return BRAND_PLATE_INK
}

export function listSocialPlatforms(): readonly SocialPlatform[] {
  return SOCIAL_PLATFORMS
}

function readControlSide(size: SocialButtonSize): number {
  switch (size) {
    case 'm':
      return theme.controlHeight

    case 'l':
      return theme.controlHeightLarge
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

function readColorInk(platform: SocialPlatform): string {
  const isForeground = readIsForegroundInk(platform)

  if (isForeground) {
    return theme.foreground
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
  tone: SocialTone,
): string | null {
  switch (tone) {
    case 'gray':
      return theme.mutedForeground

    case 'brand': {
      const isGoogle = platform == 'google'

      if (isGoogle) {
        return null
      }

      return readBrandInk(platform)
    }

    case 'color': {
      const isColorful = readIsColorfulPlatform(platform)

      if (isColorful) {
        return null
      }

      return readColorInk(platform)
    }
  }
}

function readBrandPlate(platform: SocialPlatform): string {
  const isForeground = readIsForegroundPlate(platform)

  if (isForeground) {
    return theme.foreground
  }

  const isGoogle = platform == 'google'

  if (isGoogle) {
    return theme.secondary
  }

  return readBrandColor(platform)
}

function readPlateColor(platform: SocialPlatform, tone: SocialTone): string {
  switch (tone) {
    case 'brand':
      return readBrandPlate(platform)

    case 'color':
      return theme.background

    case 'gray':
      return theme.background
  }
}

function readWordsColor(platform: SocialPlatform, tone: SocialTone): string {
  const isBrand = tone == 'brand'

  if (isBrand == false) {
    return theme.foreground
  }

  const isGoogle = platform == 'google'

  if (isGoogle) {
    return theme.foreground
  }

  return readBrandInk(platform)
}

function readPlateOpacity(isDisabled: boolean): number {
  if (isDisabled) {
    return theme.disabledOpacity
  }

  const fullOpacity = 1

  return fullOpacity
}

function readHorizontalPadding(isIconOnly: boolean): number {
  if (isIconOnly) {
    const noPadding = 0

    return noPadding
  }

  return theme.fieldPaddingHorizontal
}

function readBorderColor(platform: SocialPlatform, tone: SocialTone): string {
  const isBrand = tone == 'brand'

  if (isBrand == false) {
    return theme.border
  }

  const isGoogle = platform == 'google'

  if (isGoogle) {
    return theme.border
  }

  return readBrandPlate(platform)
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
