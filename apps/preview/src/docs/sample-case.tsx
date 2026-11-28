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

export type SampleSpan = 'third' | 'quarter' | 'half' | 'full'

interface SampleCaseProps {
  name: string
  api: string
  span: SampleSpan
  children: ReactNode
}

interface SampleGroupProps {
  title: string
  note: string
  children: ReactNode
}

interface SampleBoardProps {
  children: ReactNode
}

function pickCodeFont() {
  const isIos = Platform.OS == 'ios'

  if (isIos) {
    return 'Menlo'
  }

  return 'monospace'
}

export function SampleCase({ name, api, span, children }: SampleCaseProps) {
  const tileLook = pickSampleSpan(span)

  return (
    <View style={tileLook}>
      <Label entrance="none">{name}</Label>

      <View style={looks.well}>{children}</View>

      <Text style={looks.api}>{api}</Text>
    </View>
  )
}

export function SampleGroup({ title, note, children }: SampleGroupProps) {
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

export function SampleBoard({ children }: SampleBoardProps) {
  return <View style={looks.board}>{children}</View>
}

const looks = StyleSheet.create({
  board: {
    width: '100%',
    alignSelf: 'stretch',
    gap: 28,
  },
  group: {
    width: '100%',
    gap: theme.dialogGap,
  },
  groupHeading: {
    gap: 4,
  },
  groupTitle: {
    color: theme.foreground,
    fontSize: theme.titleSize,
    fontWeight: '600',
  },
  note: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
    lineHeight: 20,
  },
  grid: {
    width: '100%',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  tile: {
    gap: 12,
    padding: theme.buttonPaddingHorizontal,
    borderRadius: theme.radiusMedium,
    backgroundColor: theme.secondary,
  },
  tileThird: {
    width: '31.5%',
    minWidth: 200,
  },
  tileQuarter: {
    width: '23%',
    minWidth: 200,
  },
  tileHalf: {
    width: '48%',
    minWidth: 320,
  },
  tileFull: {
    width: '100%',
  },
  well: {
    flexGrow: 1,
    minHeight: theme.controlHeightLarge,
    justifyContent: 'flex-start',
    alignItems: 'flex-start',
  },
  api: {
    color: theme.mutedForeground,
    fontFamily: pickCodeFont(),
    fontSize: theme.labelSize,
    lineHeight: 20,
  },
})

function pickSampleSpan(span: SampleSpan): StyleProp<ViewStyle> {
  switch (span) {
    case 'third':
      return [looks.tile, looks.tileThird]
    case 'quarter':
      return [looks.tile, looks.tileQuarter]
    case 'half':
      return [looks.tile, looks.tileHalf]
    case 'full':
      return [looks.tile, looks.tileFull]
  }
}
