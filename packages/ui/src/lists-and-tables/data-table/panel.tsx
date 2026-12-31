import type { ReactNode, RefObject } from 'react'
import { Pressable, type PressableInstance } from 'react-native'
import { useStyles } from '../../design/design-provider'
import { useRowHeight } from '../../hooks/use-row-height'
import { Icon, type IconName } from '../../icons/icon/icon'
import { FloatingPanel } from '../../overlays/floating-panel/floating-panel'
import { describePanelLooks } from '../../overlays/panel-looks'
import { Text } from '../../words-and-labels/text/text'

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
  const { label, rows } = useStyles(describePanelLooks)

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
  const { words } = useStyles(describePanelLooks)
  const pickLineLook = useLineLook(disabled)

  return (
    <Pressable
      accessibilityRole="button"
      aria-disabled={disabled}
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
interface LineFace {
  pressed: boolean
  hovered?: boolean | undefined
}

// The look of a row in every panel, for lines that a person walks to with Tab.
export function useLineLook(isDisabled: boolean) {
  const { row, rowDisabled, rowPointed } = useStyles(describePanelLooks)
  const minHeight = useRowHeight()

  return function pickLineLook({ pressed, hovered = false }: LineFace) {
    const isPointed = (pressed || hovered) && isDisabled == false

    return [
      row,
      { minHeight },
      isPointed && rowPointed,
      isDisabled && rowDisabled,
    ]
  }
}

const PANEL_WIDTH = 256
