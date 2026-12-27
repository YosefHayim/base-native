import type { ReactNode } from 'react'
import {
  Pressable,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from './design'
import { prepareLooks, useDesign, useLooks } from './design-provider'
import { Entrance, type EntrancePreset } from './entrance'
import { CloseMark } from './marks'
import { Text } from './text'

interface PressState {
  pressed: boolean
}

interface FilterBarSlotProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

interface FilterBarRootProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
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
  style?: StyleProp<ViewStyle>
}

interface FilterBarDateProps {
  label: string
  onPress?: () => void
  style?: StyleProp<ViewStyle>
}

interface FilterBarPeriodProps {
  label: string
  selected: boolean
  onPress: () => void
  style?: StyleProp<ViewStyle>
}

function FilterBarRoot({ children, style, entrance }: FilterBarRootProps) {
  const looks = useLooks(describeLooks)

  return (
    <Entrance preset={entrance} style={[looks.root, style]}>
      <View style={looks.root}>{children}</View>
    </Entrance>
  )
}

function FilterBarContent({ children, style }: FilterBarSlotProps) {
  const looks = useLooks(describeLooks)

  return <View style={[looks.content, style]}>{children}</View>
}

function FilterBarActions({ children, style }: FilterBarSlotProps) {
  const looks = useLooks(describeLooks)

  return <View style={[looks.actions, style]}>{children}</View>
}

function FilterBarClause({
  fieldLabel,
  operatorLabel,
  pickedLabel,
  removeLabel,
  onRemove,
  style,
}: FilterBarClauseProps) {
  const looks = useLooks(describeLooks)
  const design = useDesign()
  const segments = listClauseSegments({
    fieldLabel,
    operatorLabel,
    pickedLabel,
  })

  function pickRemoveLook({ pressed }: PressState) {
    if (pressed) {
      return [looks.remove, looks.pressed]
    }

    return looks.remove
  }

  return (
    <View style={[looks.clause, style]}>
      {segments.map(function showSegment(segment) {
        return (
          <View key={segment.key} style={looks.clauseSegment}>
            <Text numberOfLines={1} style={looks.segmentLabel}>
              {segment.label}
            </Text>
          </View>
        )
      })}

      <Pressable
        accessibilityLabel={removeLabel}
        accessibilityRole="button"
        onPress={onRemove}
        style={pickRemoveLook}
      >
        <CloseMark color={design.mutedForeground} />
      </Pressable>
    </View>
  )
}

function FilterBarDate({ label, onPress, style }: FilterBarDateProps) {
  const looks = useLooks(describeLooks)

  function handlePress() {
    const isMissingPress = onPress == null

    if (isMissingPress) {
      return
    }

    onPress()
  }

  function pickDateLook({ pressed }: PressState) {
    if (pressed) {
      return [looks.segment, looks.pressed, style]
    }

    return [looks.segment, style]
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

function FilterBarPeriod({
  label,
  selected,
  onPress,
  style,
}: FilterBarPeriodProps) {
  const looks = useLooks(describeLooks)
  const plateLook = pickPeriodPlate(selected, looks)

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={[plateLook, style]}
    >
      <Text style={looks.segmentLabel}>{label}</Text>
    </Pressable>
  )
}

function FilterBarMenu({ children, style }: FilterBarSlotProps) {
  const looks = useLooks(describeLooks)

  return <View style={[looks.menu, style]}>{children}</View>
}

const hairlineWidth = 1
const menuMinWidth = 240

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    root: {
      width: '100%',
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: design.dialogGap,
    },
    content: {
      flexGrow: 1,
      flexShrink: 1,
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      gap: design.actionGap,
    },
    actions: {
      flexDirection: 'row',
      flexShrink: 0,
      alignItems: 'center',
      gap: design.actionGap,
    },
    clause: {
      flexDirection: 'row',
      alignItems: 'stretch',
      maxWidth: '100%',
      minHeight: design.controlHeight,
      overflow: 'hidden',
      borderWidth: hairlineWidth,
      borderColor: design.border,
      borderRadius: design.radiusMedium,
      backgroundColor: design.background,
    },
    clauseSegment: {
      flexShrink: 1,
      justifyContent: 'center',
      paddingHorizontal: 10,
      borderEndWidth: hairlineWidth,
      borderColor: design.border,
    },
    remove: {
      alignItems: 'center',
      justifyContent: 'center',
      width: design.controlHeightSmall,
    },
    pressed: {
      backgroundColor: design.secondary,
    },
    segment: {
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: design.controlHeight,
      paddingHorizontal: design.fieldPaddingHorizontal,
      borderWidth: hairlineWidth,
      borderColor: design.border,
      borderRadius: design.radiusMedium,
      backgroundColor: design.background,
    },
    segmentLabel: {
      color: design.foreground,
      fontSize: design.labelSize,
    },
    periodChosen: {
      backgroundColor: design.secondary,
      borderColor: design.primary,
    },
    menu: {
      alignSelf: 'flex-start',
      gap: design.actionGap,
      minWidth: menuMinWidth,
      padding: design.dialogGap,
      borderWidth: hairlineWidth,
      borderColor: design.border,
      borderRadius: design.radiusLarge,
      backgroundColor: design.background,
    },
  })

  return looks
}

type Looks = ReturnType<typeof describeLooks>

function listClauseSegments(labels: ClauseLabels): readonly ClauseSegment[] {
  return [
    { key: 'field', label: labels.fieldLabel },
    { key: 'operator', label: labels.operatorLabel },
    { key: 'picked', label: labels.pickedLabel },
  ]
}

function pickPeriodPlate(isChosen: boolean, looks: Looks) {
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

prepareLooks(describeLooks)
