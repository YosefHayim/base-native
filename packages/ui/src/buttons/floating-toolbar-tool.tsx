import { useEffect } from 'react'
import {
  Pressable,
  type PressableStateCallbackType,
  StyleSheet,
  type ViewInstance,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareLooks, useDesign, useLooks } from '../design/design-provider'
import type { MarkerChoices } from '../hooks/use-marker-choices'
import { Icon, type IconName } from '../icons/icon'
import { Text } from '../words-and-labels/text'
import {
  MORE_ROW_HEIGHT,
  PILL_PADDING,
  TOOL_SIDE,
} from './floating-toolbar-shape'

export interface FloatingTool {
  id: string
  label: string
  icon: IconName
  disabled?: boolean
  // Does something at once, such as undo. A tool without it can be chosen.
  onPress?: () => void
}

interface RowToolProps {
  tool: FloatingTool
  isChosen: boolean
  isUnderMarker: boolean
  // Only for the button that shows more tools.
  isExpanded?: boolean
  marker: MarkerChoices
  // The marker can be dropped on it.
  canBeChosen: boolean
  opacity: number
  // So that the arrow keys can go from one to the next.
  onNode: (toolId: string, node: ViewInstance | null) => void
  onFocusTool: (toolId: string) => void
}

interface MoreToolProps {
  tool: FloatingTool
  isChosen: boolean
  width: number
  onPress: () => void
  // So that the arrow keys can go from one to the next.
  onNode: (toolId: string, node: ViewInstance | null) => void
  onFocusTool: (toolId: string) => void
}

export function RowTool({
  tool,
  isChosen,
  isUnderMarker,
  isExpanded,
  marker,
  canBeChosen,
  opacity,
  onNode,
  onFocusTool,
}: RowToolProps) {
  const looks = useLooks(describeLooks)
  const design = useDesign()
  const { rememberDisabled } = marker
  const isDisabled = tool.disabled == true
  const canHoldMarker = canBeChosen && isDisabled == false
  let ink = design.foreground

  if (isUnderMarker) {
    ink = design.primaryForeground
  }

  useEffect(function tellMarker() {
    rememberDisabled(tool.id, canHoldMarker == false)
  })

  function pickLook({ pressed }: PressableStateCallbackType) {
    return [
      looks.tool,
      // The marker comes once it is measured. Until then the icon would stand
      // on nothing.
      isUnderMarker && marker.goal == null && looks.ownMarker,
      pressed && isUnderMarker == false && looks.pressed,
      { opacity: pickOpacity(opacity, isDisabled, design.disabledOpacity) },
    ]
  }

  return (
    <Pressable
      accessibilityLabel={tool.label}
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled }}
      aria-expanded={isExpanded}
      aria-pressed={pickPressedState(tool, isChosen, isExpanded)}
      disabled={isDisabled}
      onFocus={function tellFocus() {
        onFocusTool(tool.id)
      }}
      ref={function tellNode(node) {
        onNode(tool.id, node)
      }}
      style={pickLook}
      {...marker.readChoiceEvents(tool.id)}
    >
      <Icon color={ink} height={ICON_SIDE} name={tool.icon} width={ICON_SIDE} />
    </Pressable>
  )
}

export function MoreTool({
  tool,
  isChosen,
  width,
  onPress,
  onNode,
  onFocusTool,
}: MoreToolProps) {
  const looks = useLooks(describeLooks)
  const isDisabled = tool.disabled == true

  function pickLook({ pressed }: PressableStateCallbackType) {
    return [
      looks.moreTool,
      { width },
      isChosen && looks.chosen,
      pressed && looks.pressed,
      isDisabled && looks.disabled,
    ]
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled }}
      aria-pressed={pickPressedState(tool, isChosen, undefined)}
      disabled={isDisabled}
      onFocus={function tellFocus() {
        onFocusTool(tool.id)
      }}
      onPress={onPress}
      ref={function tellNode(node) {
        onNode(tool.id, node)
      }}
      style={pickLook}
    >
      <Icon
        color="foreground"
        height={ICON_SIDE}
        name={tool.icon}
        width={ICON_SIDE}
      />
      <Text numberOfLines={1} style={looks.moreLabel}>
        {tool.label}
      </Text>
    </Pressable>
  )
}

function pickOpacity(
  opacity: number,
  isDisabled: boolean,
  disabledOpacity: number,
): number {
  if (isDisabled) {
    return opacity * disabledOpacity
  }

  return opacity
}

// Undo is never on or off, and the button for more says that it is open.
function pickPressedState(
  tool: FloatingTool,
  isChosen: boolean,
  isExpanded: boolean | undefined,
) {
  if (tool.onPress != null || isExpanded != null) {
    return undefined
  }

  return isChosen
}

const ICON_SIDE = 20

function describeLooks(design: Design) {
  const toolRadius = readToolbarRadius(design) - PILL_PADDING

  const looks = StyleSheet.create({
    tool: {
      width: TOOL_SIDE,
      height: TOOL_SIDE,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: toolRadius,
      borderCurve: 'continuous',
    },
    ownMarker: {
      backgroundColor: design.primary,
    },
    moreTool: {
      height: MORE_ROW_HEIGHT,
      alignItems: 'center',
      justifyContent: 'center',
      gap: 7,
      paddingHorizontal: 2,
      borderRadius: toolRadius,
      borderCurve: 'continuous',
    },
    moreLabel: {
      color: design.foreground,
      fontSize: 12,
      fontWeight: '500',
      letterSpacing: -0.1,
      lineHeight: 16,
    },
    chosen: {
      backgroundColor: design.secondary,
    },
    pressed: {
      backgroundColor: design.secondaryPressed,
    },
    disabled: {
      opacity: design.disabledOpacity,
    },
  })

  return looks
}

// Half of the pill's height, or less where the app has square corners.
export function readToolbarRadius(design: Design): number {
  const halfHeight = TOOL_SIDE / 2 + PILL_PADDING

  return Math.min(design.radiusExtraLarge + 12, halfHeight)
}

prepareLooks(describeLooks)
