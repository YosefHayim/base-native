import type { ReactNode } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'

import { Entrance, type EntrancePreset } from './entrance'
import { CloseMark } from './marks'
import { theme } from './theme'

interface PressState {
  pressed: boolean
}

interface FilterBarSlotProps {
  children: ReactNode
}

interface FilterBarRootProps {
  children: ReactNode
  entrance?: EntrancePreset
}

interface ClauseSegment {
  key: string
  label: string
}

interface ClauseLabels {
  fieldLabel: string
  operatorLabel: string
  pickedLabel: string
}

interface FilterBarClauseProps {
  fieldLabel: string
  operatorLabel: string
  pickedLabel: string
  removeLabel: string
  onRemove: () => void
}

interface FilterBarDateProps {
  label: string
  onPress?: () => void
}

interface FilterBarPeriodProps {
  label: string
  isChosen: boolean
  onPress: () => void
}

function FilterBarRoot({ children, entrance = 'rise' }: FilterBarRootProps) {
  return (
    <Entrance preset={entrance} style={looks.root}>
      <View style={looks.root}>{children}</View>
    </Entrance>
  )
}

function FilterBarContent({ children }: FilterBarSlotProps) {
  return <View style={looks.content}>{children}</View>
}

function FilterBarActions({ children }: FilterBarSlotProps) {
  return <View style={looks.actions}>{children}</View>
}

function showSegment(segment: ClauseSegment) {
  return (
    <View key={segment.key} style={looks.clauseSegment}>
      <Text numberOfLines={1} style={looks.segmentLabel}>
        {segment.label}
      </Text>
    </View>
  )
}

function pickRemoveLook({ pressed }: PressState) {
  if (pressed) {
    return [looks.remove, looks.pressed]
  }

  return looks.remove
}

function pickDateLook({ pressed }: PressState) {
  if (pressed) {
    return [looks.segment, looks.pressed]
  }

  return looks.segment
}

function FilterBarClause({
  fieldLabel,
  operatorLabel,
  pickedLabel,
  removeLabel,
  onRemove,
}: FilterBarClauseProps) {
  const segments = listClauseSegments({
    fieldLabel,
    operatorLabel,
    pickedLabel,
  })

  return (
    <View style={looks.clause}>
      {segments.map(showSegment)}

      <Pressable
        accessibilityLabel={removeLabel}
        accessibilityRole="button"
        onPress={onRemove}
        style={pickRemoveLook}
      >
        <CloseMark color={theme.mutedForeground} />
      </Pressable>
    </View>
  )
}

function FilterBarDate({ label, onPress }: FilterBarDateProps) {
  function handlePress() {
    const isMissingPress = onPress == null

    if (isMissingPress) {
      return
    }

    onPress()
  }

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      onPress={handlePress}
      style={pickDateLook}
    >
      <Text style={looks.segmentLabel}>{label}</Text>
    </Pressable>
  )
}

function FilterBarPeriod({ label, isChosen, onPress }: FilterBarPeriodProps) {
  const plateLook = pickPeriodPlate(isChosen)

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      accessibilityState={{ selected: isChosen }}
      onPress={onPress}
      style={plateLook}
    >
      <Text style={looks.segmentLabel}>{label}</Text>
    </Pressable>
  )
}

function FilterBarMenu({ children }: FilterBarSlotProps) {
  return <View style={looks.menu}>{children}</View>
}

const hairlineWidth = 1
const menuMinWidth = 240

const looks = StyleSheet.create({
  root: {
    width: '100%',
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: theme.dialogGap,
  },
  content: {
    flexGrow: 1,
    flexShrink: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: theme.actionGap,
  },
  actions: {
    flexDirection: 'row',
    flexShrink: 0,
    alignItems: 'center',
    gap: theme.actionGap,
  },
  clause: {
    flexDirection: 'row',
    alignItems: 'stretch',
    maxWidth: '100%',
    minHeight: theme.controlHeight,
    overflow: 'hidden',
    borderWidth: hairlineWidth,
    borderColor: theme.border,
    borderRadius: theme.radiusMedium,
    backgroundColor: theme.background,
  },
  clauseSegment: {
    flexShrink: 1,
    justifyContent: 'center',
    paddingHorizontal: 10,
    borderEndWidth: hairlineWidth,
    borderColor: theme.border,
  },
  remove: {
    alignItems: 'center',
    justifyContent: 'center',
    width: theme.controlHeightSmall,
  },
  pressed: {
    backgroundColor: theme.secondary,
  },
  segment: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: theme.controlHeight,
    paddingHorizontal: theme.fieldPaddingHorizontal,
    borderWidth: hairlineWidth,
    borderColor: theme.border,
    borderRadius: theme.radiusMedium,
    backgroundColor: theme.background,
  },
  segmentLabel: {
    color: theme.foreground,
    fontSize: theme.labelSize,
  },
  periodChosen: {
    backgroundColor: theme.secondary,
    borderColor: theme.foreground,
  },
  menu: {
    alignSelf: 'flex-start',
    gap: theme.actionGap,
    minWidth: menuMinWidth,
    padding: theme.dialogGap,
    borderWidth: hairlineWidth,
    borderColor: theme.border,
    borderRadius: theme.radiusLarge,
    backgroundColor: theme.background,
  },
})

function listClauseSegments(labels: ClauseLabels): readonly ClauseSegment[] {
  return [
    { key: 'field', label: labels.fieldLabel },
    { key: 'operator', label: labels.operatorLabel },
    { key: 'picked', label: labels.pickedLabel },
  ]
}

function pickPeriodPlate(isChosen: boolean) {
  const isPeriodChosen = isChosen

  if (isPeriodChosen) {
    return [looks.segment, looks.periodChosen]
  }

  return looks.segment
}

export const FilterBar = {
  Root: FilterBarRoot,
  Content: FilterBarContent,
  Actions: FilterBarActions,
  Clause: FilterBarClause,
  Date: FilterBarDate,
  Period: FilterBarPeriod,
  Menu: FilterBarMenu,
} as const
