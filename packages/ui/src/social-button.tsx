import type { ReactNode } from 'react'
import {
  Pressable,
  type StyleProp,
  StyleSheet,
  Text,
  type ViewStyle,
} from 'react-native'

import { BrandIcon, type BrandIconName } from './brand-icon'
import { readBrandIconDefinition } from './brand-icon-registry'
import { Entrance, type EntrancePreset } from './entrance'
import type { Theme } from './theme'
import { prepareLooks, useLooks, useTheme } from './theme-provider'

const SOCIAL_ICON_SIDE = 20

export type SocialPlatform = Exclude<
  BrandIconName,
  'appgallery' | 'galaxy-store' | 'google-play'
>

export type SocialButtonVariant = 'brand' | 'color' | 'gray'
export type SocialButtonSize = 'md' | 'lg'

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
  variant?: SocialButtonVariant
  size?: SocialButtonSize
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

function SocialLabel({ color, label }: SocialLabelProps) {
  const looks = useLooks(describeLooks)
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
  disabled: isDisabled = false,
  label,
  onPress,
  platform,
  size = 'lg',
  variant = 'brand',
  style,
  entrance = 'rise',
}: SocialButtonProps) {
  const looks = useLooks(describeLooks)
  const theme = useTheme()
  const side = readControlSide(size, theme)
  const shownLabel = label ?? null
  const isIconOnly = shownLabel == null
  const plateColor = readPlateColor(platform, variant, theme)
  const wordsColor = readWordsColor(platform, variant, theme)
  const borderColor = readBorderColor(platform, variant, theme)
  const markColor = readMarkColor(platform, variant, theme)
  const plateLook = {
    backgroundColor: plateColor,
    borderColor,
    height: side,
    opacity: readPlateOpacity(isDisabled, theme),
    paddingHorizontal: readHorizontalPadding(isIconOnly, theme),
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
    <Entrance preset={entrance} style={[entranceSize, style]}>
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

function describeLooks(theme: Theme) {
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

  return looks
}

// A brand colour is the same in light and dark, so its ink must be too.
const BRAND_PLATE_INK = '#ffffff'

function readBrandInk(platform: SocialPlatform, theme: Theme): string {
  if (readIsForegroundPlate(platform)) {
    return theme.background
  }

  return BRAND_PLATE_INK
}

export function listSocialPlatforms(): readonly SocialPlatform[] {
  return SOCIAL_PLATFORMS
}

function readControlSide(size: SocialButtonSize, theme: Theme): number {
  switch (size) {
    case 'md':
      return theme.controlHeight

    case 'lg':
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

function readColorInk(platform: SocialPlatform, theme: Theme): string {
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
  tone: SocialButtonVariant,
  theme: Theme,
): string | null {
  switch (tone) {
    case 'gray':
      return theme.mutedForeground

    case 'brand': {
      const isGoogle = platform == 'google'

      if (isGoogle) {
        return null
      }

      return readBrandInk(platform, theme)
    }

    case 'color': {
      const isColorful = readIsColorfulPlatform(platform)

      if (isColorful) {
        return null
      }

      return readColorInk(platform, theme)
    }
  }
}

function readBrandPlate(platform: SocialPlatform, theme: Theme): string {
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

function readPlateColor(
  platform: SocialPlatform,
  tone: SocialButtonVariant,
  theme: Theme,
): string {
  switch (tone) {
    case 'brand':
      return readBrandPlate(platform, theme)

    case 'color':
      return theme.background

    case 'gray':
      return theme.background
  }
}

function readWordsColor(
  platform: SocialPlatform,
  tone: SocialButtonVariant,
  theme: Theme,
): string {
  const isBrand = tone == 'brand'

  if (isBrand == false) {
    return theme.foreground
  }

  const isGoogle = platform == 'google'

  if (isGoogle) {
    return theme.foreground
  }

  return readBrandInk(platform, theme)
}

function readPlateOpacity(isDisabled: boolean, theme: Theme): number {
  if (isDisabled) {
    return theme.disabledOpacity
  }

  const fullOpacity = 1

  return fullOpacity
}

function readHorizontalPadding(isIconOnly: boolean, theme: Theme): number {
  if (isIconOnly) {
    const noPadding = 0

    return noPadding
  }

  return theme.fieldPaddingHorizontal
}

function readBorderColor(
  platform: SocialPlatform,
  tone: SocialButtonVariant,
  theme: Theme,
): string {
  const isBrand = tone == 'brand'

  if (isBrand == false) {
    return theme.border
  }

  const isGoogle = platform == 'google'

  if (isGoogle) {
    return theme.border
  }

  return readBrandPlate(platform, theme)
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
