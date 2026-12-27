import type { ReactNode, RefObject } from 'react'
import {
  Platform,
  Pressable,
  type PressableInstance,
  type PressableStateCallbackType,
  StyleSheet,
} from 'react-native'
import type { Design } from './design'
import { prepareLooks, useLooks } from './design-provider'
import { FloatingPanel } from './floating-panel'
import { Icon, type IconName } from './icon'
import { describePanelLooks } from './panel-looks'
import { Text } from './text'
import { useRowHeight } from './use-row-height'

interface TablePanelProps {
  anchorRef: RefObject<PressableInstance | null>
  isOpen: boolean
  title: string
  children: ReactNode
  onClose: () => void
}

interface PanelLineProps {
  label: string
  icon: IconName
  onPress: () => void
  disabled?: boolean
}

export function TablePanel({
  anchorRef,
  isOpen,
  title,
  children,
  onClose,
}: TablePanelProps) {
  const { label, rows } = useLooks(describePanelLooks)

  return (
    <FloatingPanel
      anchorRef={anchorRef}
      isOpen={isOpen}
      keys="dialog"
      label={title}
      leastWidth={PANEL_WIDTH}
      mostWidth={PANEL_WIDTH}
      onClose={onClose}
      style={rows}
    >
      <Text accessibilityRole="header" numberOfLines={1} style={label}>
        {title}
      </Text>
      {children}
    </FloatingPanel>
  )
}

export function PanelLine({
  label,
  icon,
  onPress,
  disabled = false,
}: PanelLineProps) {
  const { words } = useLooks(describePanelLooks)
  const pickLineLook = useLineLook(disabled)

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={pickLineLook}
    >
      <Icon color="mutedForeground" height={16} name={icon} width={16} />
      <Text numberOfLines={1} style={words}>
        {label}
      </Text>
    </Pressable>
  )
}

// Only a browser knows a mouse that stands over a line.
interface LineFace extends PressableStateCallbackType {
  hovered?: boolean
}

// The look of a row in every panel, for lines that a person walks to with Tab.
export function useLineLook(isDisabled: boolean) {
  const { row, rowDisabled, rowPointed } = useLooks(describePanelLooks)
  const looks = useLooks(describeLooks)
  const minHeight = useRowHeight()

  return function pickLineLook({ pressed, hovered = false }: LineFace) {
    const isPointed = (pressed || hovered) && isDisabled == false

    return [
      row,
      looks.line,
      { minHeight },
      isPointed && rowPointed,
      isDisabled && rowDisabled,
    ]
  }
}

const PANEL_WIDTH = 256

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    // The shared row hides the ring, because its ground shows the focus. These
    // lines are reached with Tab, so they keep it, a little inside. A phone
    // would draw it around every line, always.
    line: {
      outlineOffset: -2,
      outlineWidth: Platform.select({ web: design.focusRingWidth, default: 0 }),
    },
  })

  return looks
}

prepareLooks(describeLooks)
