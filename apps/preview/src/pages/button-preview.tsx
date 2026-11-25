import { Button, type ButtonSize, type ButtonVariant } from 'base-native/button'
import { Label } from 'base-native/label'
import { theme } from 'base-native/theme'
import type { ReactNode } from 'react'
import {
  Platform,
  type StyleProp,
  StyleSheet,
  Text,
  View,
  type ViewStyle,
} from 'react-native'

import en from '../en.json'

const CASE_GAP = 12
const NOTE_LINE_HEIGHT = 20
const TILE_MIN_WIDTH = 200

type TileSpan = 'third' | 'quarter'

interface CaseTileProps {
  name: string
  api: string
  span: TileSpan
  children: ReactNode
}

interface CaseGroupProps {
  title: string
  note: string
  children: ReactNode
}

interface LookSample {
  id: string
  name: string
  label: string
  api: string
  variant: ButtonVariant
  isDisabled: boolean
}

interface SizeSample {
  id: string
  name: string
  wordLabel: string
  wordSize: ButtonSize
  iconSize: ButtonSize
  api: string
}

interface MixSample {
  id: string
  name: string
  label: string
  api: string
  variant: ButtonVariant
  size: ButtonSize
}

function ignorePress() {}

function pickCodeFont() {
  const isIos = Platform.OS == 'ios'

  if (isIos) {
    return 'Menlo'
  }

  return 'monospace'
}

function CaseTile({ name, api, span, children }: CaseTileProps) {
  const tileLook = pickTileLook(span)

  return (
    <View style={tileLook}>
      <Label entrance="none">{name}</Label>

      <View style={looks.well}>{children}</View>

      <Text style={looks.api}>{api}</Text>
    </View>
  )
}

function CaseGroup({ title, note, children }: CaseGroupProps) {
  return (
    <View style={looks.group}>
      <View style={looks.groupHeading}>
        <Text style={looks.groupTitle}>{title}</Text>
        <Text style={looks.note}>{note}</Text>
      </View>

      <View style={looks.grid}>{children}</View>
    </View>
  )
}

export function ButtonPreview() {
  return (
    <View style={looks.board}>
      <CaseGroup note={en.buttonLooksNote} title={en.buttonLooks}>
        {LOOK_SAMPLES.map(showLook)}
      </CaseGroup>

      <CaseGroup note={en.buttonSizesNote} title={en.buttonSizes}>
        {SIZE_SAMPLES.map(showSize)}
      </CaseGroup>

      <CaseGroup note={en.buttonCombinationsNote} title={en.buttonCombinations}>
        {MIX_SAMPLES.map(showMix)}
      </CaseGroup>
    </View>
  )
}

const sectionGap = 28
const headingGap = 4
const lookTileWidth = '31.5%'
const sizeTileWidth = '23%'

const looks = StyleSheet.create({
  board: {
    width: '100%',
    alignSelf: 'stretch',
    gap: sectionGap,
  },
  group: {
    width: '100%',
    gap: theme.dialogGap,
  },
  groupHeading: {
    gap: headingGap,
  },
  groupTitle: {
    color: theme.foreground,
    fontSize: theme.titleSize,
    fontWeight: '600',
  },
  note: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
    lineHeight: NOTE_LINE_HEIGHT,
  },
  grid: {
    width: '100%',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: CASE_GAP,
  },
  tile: {
    gap: CASE_GAP,
    padding: theme.buttonPaddingHorizontal,
    borderRadius: theme.radiusMedium,
    backgroundColor: theme.secondary,
  },
  tileThird: {
    width: lookTileWidth,
    minWidth: TILE_MIN_WIDTH,
  },
  tileQuarter: {
    width: sizeTileWidth,
    minWidth: TILE_MIN_WIDTH,
  },
  well: {
    flexGrow: 1,
    minHeight: theme.controlHeightLarge,
    justifyContent: 'center',
    alignItems: 'flex-start',
  },
  pair: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.actionGap,
  },
  api: {
    color: theme.mutedForeground,
    fontFamily: pickCodeFont(),
    fontSize: theme.labelSize,
    lineHeight: NOTE_LINE_HEIGHT,
  },
})

function pickTileLook(span: TileSpan): StyleProp<ViewStyle> {
  switch (span) {
    case 'third':
      return [looks.tile, looks.tileThird]
    case 'quarter':
      return [looks.tile, looks.tileQuarter]
  }
}

function showLook(sample: LookSample) {
  return (
    <CaseTile key={sample.id} api={sample.api} name={sample.name} span="third">
      <Button
        entrance="none"
        isDisabled={sample.isDisabled}
        label={sample.label}
        variant={sample.variant}
        onPress={ignorePress}
      />
    </CaseTile>
  )
}

function showSize(sample: SizeSample) {
  return (
    <CaseTile
      key={sample.id}
      api={sample.api}
      name={sample.name}
      span="quarter"
    >
      <View style={looks.pair}>
        <Button
          entrance="none"
          label={sample.wordLabel}
          size={sample.wordSize}
          onPress={ignorePress}
        />

        <Button
          entrance="none"
          label={en.buttonIconMark}
          size={sample.iconSize}
          onPress={ignorePress}
        />
      </View>
    </CaseTile>
  )
}

function showMix(sample: MixSample) {
  return (
    <CaseTile
      key={sample.id}
      api={sample.api}
      name={sample.name}
      span="quarter"
    >
      <Button
        entrance="none"
        label={sample.label}
        size={sample.size}
        variant={sample.variant}
        onPress={ignorePress}
      />
    </CaseTile>
  )
}

const LOOK_SAMPLES: readonly LookSample[] = [
  {
    id: 'primary',
    name: en.buttonPrimary,
    label: en.buttonPrimary,
    api: en.buttonApiPrimary,
    variant: 'primary',
    isDisabled: false,
  },
  {
    id: 'destructive',
    name: en.buttonDestructive,
    label: en.buttonDestructive,
    api: en.buttonApiDestructive,
    variant: 'destructive',
    isDisabled: false,
  },
  {
    id: 'outline',
    name: en.buttonOutline,
    label: en.buttonOutline,
    api: en.buttonApiOutline,
    variant: 'outline',
    isDisabled: false,
  },
  {
    id: 'secondary',
    name: en.buttonSecondary,
    label: en.buttonSecondary,
    api: en.buttonApiSecondary,
    variant: 'secondary',
    isDisabled: false,
  },
  {
    id: 'ghost',
    name: en.buttonGhost,
    label: en.buttonGhost,
    api: en.buttonApiGhost,
    variant: 'ghost',
    isDisabled: false,
  },
  {
    id: 'link',
    name: en.buttonLinkLook,
    label: en.buttonLinkLook,
    api: en.buttonApiLink,
    variant: 'link',
    isDisabled: false,
  },
  {
    id: 'disabled',
    name: en.buttonDisabled,
    label: en.buttonDisabled,
    api: en.buttonApiDisabled,
    variant: 'primary',
    isDisabled: true,
  },
]

const SIZE_SAMPLES: readonly SizeSample[] = [
  {
    id: 'extraSmall',
    name: en.buttonExtraSmall,
    wordLabel: en.buttonExtraSmall,
    wordSize: 'extraSmall',
    iconSize: 'iconExtraSmall',
    api: en.buttonApiExtraSmallPair,
  },
  {
    id: 'small',
    name: en.buttonSmall,
    wordLabel: en.buttonSmall,
    wordSize: 'small',
    iconSize: 'iconSmall',
    api: en.buttonApiSmallPair,
  },
  {
    id: 'medium',
    name: en.buttonMedium,
    wordLabel: en.buttonMedium,
    wordSize: 'medium',
    iconSize: 'icon',
    api: en.buttonApiMediumPair,
  },
  {
    id: 'large',
    name: en.buttonLarge,
    wordLabel: en.buttonLarge,
    wordSize: 'large',
    iconSize: 'iconLarge',
    api: en.buttonApiLargePair,
  },
]

const MIX_SAMPLES: readonly MixSample[] = [
  {
    id: 'destructiveLarge',
    name: en.buttonDestructiveLarge,
    label: en.buttonDestructive,
    api: en.buttonApiDestructiveLarge,
    variant: 'destructive',
    size: 'large',
  },
  {
    id: 'outlineSmall',
    name: en.buttonOutlineSmall,
    label: en.buttonOutline,
    api: en.buttonApiOutlineSmall,
    variant: 'outline',
    size: 'small',
  },
  {
    id: 'ghostIcon',
    name: en.buttonGhostIcon,
    label: en.buttonIconMark,
    api: en.buttonApiGhostIcon,
    variant: 'ghost',
    size: 'icon',
  },
  {
    id: 'linkExtraSmall',
    name: en.buttonLinkExtraSmall,
    label: en.buttonLinkLook,
    api: en.buttonApiLinkExtraSmall,
    variant: 'link',
    size: 'extraSmall',
  },
]
