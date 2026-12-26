import { type ReactElement, useState } from 'react'
import {
  type LayoutChangeEvent,
  Pressable,
  type StyleProp,
  StyleSheet,
  Text,
  TextInput,
  View,
  type ViewStyle,
} from 'react-native'

import { Entrance, type EntrancePreset } from './entrance'
import type { Theme } from './theme'
import { prepareLooks, useLooks, useTheme } from './theme-provider'

export type MarketingBannerWidth = 'standard' | 'fullWidth'

export type MarketingBannerVariant = 'default' | 'brand'

export type MarketingBannerContent =
  'textField' | 'singleAction' | 'dualAction' | 'slim' | 'countdown'

export interface BannerCountdownPart {
  id: string
  unit: string
  value: number
}

interface BannerBase {
  width: MarketingBannerWidth
  variant: MarketingBannerVariant
  eyebrow?: string
  title: string
  description: string
  entrance?: EntrancePreset
  style?: StyleProp<ViewStyle>
}

interface BannerTextField extends BannerBase {
  content: 'textField'
  fieldLabel: string
  placeholder: string
  submitLabel: string
  confirmation: string
  startOverLabel?: string
}

interface BannerSingleAction extends BannerBase {
  content: 'singleAction'
  primaryLabel: string
  onPrimaryPress?: () => void
}

interface BannerDualAction extends BannerBase {
  content: 'dualAction'
  primaryLabel: string
  secondaryLabel: string
  onPrimaryPress?: () => void
  onSecondaryPress?: () => void
}

interface BannerSlim extends BannerBase {
  content: 'slim'
  actionLabel: string
  onActionPress?: () => void
}

interface BannerCountdown extends BannerBase {
  content: 'countdown'
  countdownLabel: string
  parts: readonly BannerCountdownPart[]
  actionLabel: string
  onActionPress?: () => void
}

export type MarketingBannerProps =
  | BannerTextField
  | BannerSingleAction
  | BannerDualAction
  | BannerSlim
  | BannerCountdown

export interface BannerPalette {
  actionLabel: string
  actionPlate: string
  eyebrow: string
  outline: string
  plate: string
  quietLabel: string
  quietOutline: string
  quietPlate: string
  supporting: string
  title: string
}

interface BannerPieceProps {
  palette: BannerPalette
}

interface BannerActionProps extends BannerPieceProps {
  label: string
  onPress?: () => void
  tone: 'solid' | 'quiet'
}

interface CountdownStripProps extends BannerPieceProps {
  parts: readonly BannerCountdownPart[]
}

interface BannerFieldProps extends BannerPieceProps {
  banner: BannerTextField
}

function BannerAction({ label, onPress, palette, tone }: BannerActionProps) {
  const looks = useLooks(describeLooks)
  const isQuiet = tone == 'quiet'
  const plateColor = isQuiet ? palette.quietPlate : palette.actionPlate
  const labelColor = isQuiet ? palette.quietLabel : palette.actionLabel
  const outlineColor = isQuiet ? palette.quietOutline : plateColor
  const borderLook = isQuiet ? looks.actionQuietBorder : looks.actionSolidBorder

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={[
        looks.action,
        borderLook,
        {
          backgroundColor: plateColor,
          borderColor: outlineColor,
        },
      ]}
    >
      <Text style={[looks.actionLabel, { color: labelColor }]}>{label}</Text>
    </Pressable>
  )
}

function CountdownStrip({ parts, palette }: CountdownStripProps) {
  const looks = useLooks(describeLooks)

  return (
    <View style={looks.countdown}>
      {parts.map(function showCountdownPart(part: BannerCountdownPart) {
        return (
          <View
            key={part.id}
            style={[looks.countTile, { borderColor: palette.quietOutline }]}
          >
            <Text style={[looks.countValue, { color: palette.title }]}>
              {formatCountdownValue(part.value)}
            </Text>
            <Text style={[looks.countUnit, { color: palette.supporting }]}>
              {part.unit}
            </Text>
          </View>
        )
      })}
    </View>
  )
}

function BannerField({ banner, palette }: BannerFieldProps) {
  const looks = useLooks(describeLooks)
  const theme = useTheme()
  const [typedText, setTypedText] = useState('')
  const [isSubmitted, setIsSubmitted] = useState(false)
  const [formHeight, setFormHeight] = useState(0)

  function rememberFormHeight(event: LayoutChangeEvent) {
    setFormHeight(event.nativeEvent.layout.height)
  }

  function startOver() {
    setTypedText('')
    setIsSubmitted(false)
  }

  function handleType(nextText: string) {
    setTypedText(nextText)
  }

  function handleSubmit() {
    const isTextEmpty = typedText.trim() == ''

    if (isTextEmpty) {
      return
    }

    setIsSubmitted(true)
  }

  if (isSubmitted) {
    const sentHeight = { minHeight: formHeight }
    let startOverButton = null

    if (banner.startOverLabel != null) {
      startOverButton = (
        <BannerAction
          label={banner.startOverLabel}
          onPress={startOver}
          palette={palette}
          tone="quiet"
        />
      )
    }

    return (
      <View style={[looks.sent, sentHeight]}>
        <Text style={[looks.confirmation, { color: palette.title }]}>
          {banner.confirmation}
        </Text>
        {startOverButton}
      </View>
    )
  }

  return (
    <View onLayout={rememberFormHeight} style={looks.fieldLine}>
      <View style={looks.field}>
        <Text style={[looks.fieldCaption, { color: palette.supporting }]}>
          {banner.fieldLabel}
        </Text>
        <TextInput
          accessibilityLabel={banner.fieldLabel}
          keyboardType="email-address"
          placeholder={banner.placeholder}
          placeholderTextColor={theme.mutedForeground}
          style={[
            looks.fieldInput,
            {
              borderColor: palette.outline,
              backgroundColor: theme.background,
              color: theme.foreground,
            },
          ]}
          value={typedText}
          onChangeText={handleType}
        />
      </View>

      <BannerAction
        label={banner.submitLabel}
        onPress={handleSubmit}
        palette={palette}
        tone="solid"
      />
    </View>
  )
}

function showIntro(
  banner: BannerBase,
  palette: BannerPalette,
  looks: Looks,
): ReactElement {
  return (
    <View style={looks.copy}>
      {banner.eyebrow == null ? null : (
        <Text style={[looks.eyebrow, { color: palette.eyebrow }]}>
          {banner.eyebrow}
        </Text>
      )}
      <Text style={[looks.title, { color: palette.title }]}>
        {banner.title}
      </Text>
      <Text style={[looks.supporting, { color: palette.supporting }]}>
        {banner.description}
      </Text>
    </View>
  )
}

function showContent(
  banner: MarketingBannerProps,
  palette: BannerPalette,
  looks: Looks,
): ReactElement {
  switch (banner.content) {
    case 'textField':
      return <BannerField banner={banner} palette={palette} />

    case 'singleAction':
      return (
        <View style={looks.actions}>
          <BannerAction
            label={banner.primaryLabel}
            palette={palette}
            tone="solid"
            {...(banner.onPrimaryPress
              ? { onPress: banner.onPrimaryPress }
              : {})}
          />
        </View>
      )

    case 'dualAction':
      return (
        <View style={looks.actions}>
          <BannerAction
            label={banner.secondaryLabel}
            palette={palette}
            tone="quiet"
            {...(banner.onSecondaryPress
              ? { onPress: banner.onSecondaryPress }
              : {})}
          />
          <BannerAction
            label={banner.primaryLabel}
            palette={palette}
            tone="solid"
            {...(banner.onPrimaryPress
              ? { onPress: banner.onPrimaryPress }
              : {})}
          />
        </View>
      )

    case 'slim':
      return (
        <View style={looks.actions}>
          <BannerAction
            label={banner.actionLabel}
            palette={palette}
            tone="quiet"
            {...(banner.onActionPress ? { onPress: banner.onActionPress } : {})}
          />
        </View>
      )

    case 'countdown':
      return (
        <View style={looks.countdownLine}>
          <Text style={[looks.countdownLabel, { color: palette.supporting }]}>
            {banner.countdownLabel}
          </Text>
          <CountdownStrip parts={banner.parts} palette={palette} />
          <BannerAction
            label={banner.actionLabel}
            palette={palette}
            tone="solid"
            {...(banner.onActionPress ? { onPress: banner.onActionPress } : {})}
          />
        </View>
      )
  }
}

export function MarketingBanner(banner: MarketingBannerProps) {
  const looks = useLooks(describeLooks)
  const theme = useTheme()
  const entrance = banner.entrance ?? 'rise'
  const palette = pickBannerPalette(banner.variant, theme)
  const widthLook = pickWidthLook(banner.width, looks)
  const innerLook = banner.content == 'slim' ? looks.slimInner : looks.inner

  return (
    <Entrance
      preset={entrance}
      style={[
        looks.plate,
        widthLook,
        {
          backgroundColor: palette.plate,
          borderColor: palette.outline,
        },
        banner.style,
      ]}
    >
      <View style={innerLook}>
        {showIntro(banner, palette, looks)}
        {showContent(banner, palette, looks)}
      </View>
    </Entrance>
  )
}

const ACTION_BORDER_WIDTH = 1
const bannerMaxWidth = 680
const copyMinWidth = 220
const fieldMinWidth = 200
const countTileMinWidth = 48

function describeLooks(theme: Theme) {
  const looks = StyleSheet.create({
    plate: {
      width: '100%',
      borderWidth: ACTION_BORDER_WIDTH,
      borderRadius: theme.radiusLarge,
      padding: theme.dialogPadding,
    },
    standardPlate: {
      maxWidth: bannerMaxWidth,
      alignSelf: 'center',
    },
    fullWidthPlate: {
      borderWidth: 0,
      borderRadius: 0,
    },
    inner: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      gap: theme.dialogGap,
    },
    slimInner: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      gap: theme.actionGap,
    },
    copy: {
      flexGrow: 1,
      flexShrink: 1,
      minWidth: copyMinWidth,
      gap: theme.captionGap,
    },
    eyebrow: {
      fontSize: theme.labelSize,
      fontWeight: '600',
    },
    title: {
      fontSize: theme.titleSize,
      fontWeight: '600',
    },
    supporting: {
      fontSize: theme.labelSize,
    },
    actions: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      gap: theme.actionGap,
    },
    action: {
      height: theme.controlHeight,
      paddingHorizontal: theme.buttonPaddingHorizontal,
      borderRadius: theme.radiusMedium,
      alignItems: 'center',
      justifyContent: 'center',
    },
    actionQuietBorder: {
      borderWidth: ACTION_BORDER_WIDTH,
    },
    actionSolidBorder: {
      borderWidth: 0,
    },
    actionLabel: {
      fontSize: theme.labelSize,
      fontWeight: '600',
    },
    sent: {
      alignItems: 'flex-start',
      justifyContent: 'center',
      gap: theme.actionGap,
    },
    confirmation: {
      fontSize: theme.labelSize,
      fontWeight: '600',
    },
    fieldLine: {
      flexShrink: 1,
      maxWidth: '100%',
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'flex-end',
      gap: theme.actionGap,
    },
    field: {
      flexGrow: 1,
      flexShrink: 1,
      minWidth: fieldMinWidth,
      gap: theme.captionGap,
    },
    fieldCaption: {
      fontSize: theme.labelSize,
      fontWeight: '500',
    },
    fieldInput: {
      height: theme.controlHeight,
      paddingHorizontal: theme.fieldPaddingHorizontal,
      borderRadius: theme.radiusMedium,
      borderWidth: ACTION_BORDER_WIDTH,
      fontSize: theme.labelSize,
    },
    countdownLine: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      gap: theme.actionGap,
    },
    countdownLabel: {
      fontSize: theme.labelSize,
    },
    countdown: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: theme.actionGap,
    },
    countTile: {
      minWidth: countTileMinWidth,
      padding: theme.actionGap,
      borderRadius: theme.radiusMedium,
      borderWidth: ACTION_BORDER_WIDTH,
      alignItems: 'center',
    },
    countValue: {
      fontSize: theme.bodySize,
      fontWeight: '600',
    },
    countUnit: {
      fontSize: theme.labelSize,
    },
  })

  return looks
}

type Looks = ReturnType<typeof describeLooks>

export function pickBannerPalette(
  themeMode: MarketingBannerVariant,
  theme: Theme,
): BannerPalette {
  const isBrand = themeMode == 'brand'

  if (isBrand) {
    return {
      actionLabel: theme.primaryInk,
      actionPlate: theme.background,
      eyebrow: theme.primaryForeground,
      outline: theme.transparent,
      plate: theme.primary,
      quietLabel: theme.primaryForeground,
      quietOutline: theme.primaryForeground,
      quietPlate: theme.transparent,
      supporting: theme.primaryForeground,
      title: theme.primaryForeground,
    }
  }

  return {
    actionLabel: theme.primaryForeground,
    actionPlate: theme.primary,
    eyebrow: theme.primaryInk,
    outline: theme.border,
    plate: theme.card,
    quietLabel: theme.secondaryForeground,
    quietOutline: theme.border,
    quietPlate: theme.secondary,
    supporting: theme.mutedForeground,
    title: theme.foreground,
  }
}

function pickWidthLook(width: MarketingBannerWidth, looks: Looks) {
  switch (width) {
    case 'standard':
      return looks.standardPlate

    case 'fullWidth':
      return looks.fullWidthPlate
  }
}

export function formatCountdownValue(value: number): string {
  const isSingleDigit = value >= 0 && value < 10

  if (isSingleDigit) {
    return `0${value}`
  }

  return String(value)
}

prepareLooks(describeLooks)
