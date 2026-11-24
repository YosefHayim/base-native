import type { ReactNode } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'

import { Entrance, type EntrancePreset } from './entrance'
import { theme } from './theme'

const hairlineWidth = 1
const menuMinWidth = 240

interface FilterBarSlotProps {
  children: ReactNode
}

interface FilterBarRootProps {
  children: ReactNode
  entrance?: EntrancePreset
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

interface ClauseSegment {
  key: string
  label: string
}

interface ClauseLabels {
  fieldLabel: string
  operatorLabel: string
  pickedLabel: string
}

function listClauseSegments(labels: ClauseLabels): readonly ClauseSegment[] {
  return [
    { key: 'field', label: labels.fieldLabel },
    { key: 'operator', label: labels.operatorLabel },
    { key: 'picked', label: labels.pickedLabel },
  ]
}

function showSegment(segment: ClauseSegment) {
  return (
    <View key={segment.key} style={looks.segment}>
      <Text style={looks.segmentLabel}>{segment.label}</Text>
    </View>
  )
}

interface FilterBarClauseProps {
  fieldLabel: string
  operatorLabel: string
  pickedLabel: string
  removeLabel: string
  removeMark: string
  onRemove: () => void
}

function FilterBarClause({
  fieldLabel,
  operatorLabel,
  pickedLabel,
  removeLabel,
  removeMark,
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
        style={looks.segment}
      >
        <Text style={looks.removeLabel}>{removeMark}</Text>
      </Pressable>
    </View>
  )
}

interface FilterBarDateProps {
  label: string
  onPress?: () => void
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
      style={looks.segment}
    >
      <Text style={looks.segmentLabel}>{label}</Text>
    </Pressable>
  )
}

interface FilterBarPeriodProps {
  label: string
  isChosen: boolean
  onPress: () => void
}

function pickPeriodPlate(isChosen: boolean) {
  const isPeriodChosen = isChosen

  if (isPeriodChosen) {
    return [looks.segment, looks.periodChosen]
  }

  return looks.segment
}

function pickPeriodLabel(isChosen: boolean) {
  const isPeriodChosen = isChosen

  if (isPeriodChosen) {
    return [looks.segmentLabel, looks.periodChosenLabel]
  }

  return looks.segmentLabel
}

function FilterBarPeriod({ label, isChosen, onPress }: FilterBarPeriodProps) {
  const plateLook = pickPeriodPlate(isChosen)
  const labelLook = pickPeriodLabel(isChosen)

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      accessibilityState={{ selected: isChosen }}
      onPress={onPress}
      style={plateLook}
    >
      <Text style={labelLook}>{label}</Text>
    </Pressable>
  )
}

function FilterBarMenu({ children }: FilterBarSlotProps) {
  return <View style={looks.menu}>{children}</View>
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
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: theme.actionGap,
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
  removeLabel: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
  periodChosen: {
    backgroundColor: theme.secondary,
  },
  periodChosenLabel: {
    fontWeight: '500',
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
