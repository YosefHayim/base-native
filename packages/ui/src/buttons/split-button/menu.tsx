import type { RefObject } from 'react'
import { StyleSheet, View, type ViewInstance } from 'react-native'
import type { Design } from '../../design/design/design'
import {
  prepareStyles,
  useDesign,
  useStyles,
} from '../../design/design-provider'
import { CheckMark } from '../../icons/check-mark'
import { Icon, type IconName } from '../../icons/icon/icon'
import { FloatingPanel } from '../../overlays/floating-panel/floating-panel'
import { describePanelLooks } from '../../overlays/panel-looks'
import { PanelRow, type PanelRowRole } from '../../overlays/panel-row'
import { Text } from '../../words-and-labels/text/text'

export interface SplitButtonAction {
  label: string
  onPress?: () => void
  description?: string
  icon?: IconName
  selected?: boolean
  destructive?: boolean
  disabled?: boolean
}

interface SplitButtonMenuProps {
  actions: readonly SplitButtonAction[]
  // The whole button. The menu is at least as wide.
  buttonRef: RefObject<ViewInstance | null>
  arrowRef: RefObject<ViewInstance | null>
  isOpen: boolean
  label: string
  onClose: () => void
}

interface MenuRowProps {
  action: SplitButtonAction
  onChoose: () => void
}

export function SplitButtonMenu({
  actions,
  buttonRef,
  arrowRef,
  isOpen,
  label,
  onClose,
}: SplitButtonMenuProps) {
  const { rows } = useStyles(describePanelLooks)

  return (
    <FloatingPanel
      align="end"
      anchorRef={buttonRef}
      canShrink
      isAsWideAsAnchor
      isOpen={isOpen}
      keys="menu"
      label={label}
      leastWidth={LEAST_WIDTH}
      mostWidth={MOST_WIDTH}
      onClose={onClose}
      openerRef={arrowRef}
      role="menu"
      scrolls
      style={rows}
    >
      {actions.map(function showAction(action) {
        return (
          <MenuRow
            action={action}
            key={action.label}
            onChoose={function choose() {
              onClose()
              action.onPress?.()
            }}
          />
        )
      })}
    </FloatingPanel>
  )
}

function MenuRow({ action, onChoose }: MenuRowProps) {
  const panel = useStyles(describePanelLooks)
  const styles = useStyles(createStyles)
  const design = useDesign()

  let ink = design.foreground

  if (action.destructive) {
    ink = design.destructiveInk
  }

  return (
    <PanelRow
      disabled={action.disabled == true}
      isChosen={action.selected}
      onPress={onChoose}
      role={pickRowRole(action.selected)}
    >
      {action.icon != null && (
        <Icon color={ink} height={18} name={action.icon} width={18} />
      )}

      <View style={styles.words}>
        <Text
          style={[panel.words, panel.wordsChosen, styles.label, { color: ink }]}
        >
          {action.label}
        </Text>
        {action.description != null && (
          <Text style={styles.description}>{action.description}</Text>
        )}
      </View>

      {action.selected && <CheckMark />}
    </PanelRow>
  )
}

// An action that can be the chosen one is one of several, so it says so.
function pickRowRole(isSelected: boolean | undefined): PanelRowRole {
  if (isSelected == null) {
    return 'menuitem'
  }

  return 'menuitemradio'
}

const LEAST_WIDTH = 220
const MOST_WIDTH = 320

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    words: {
      flex: 1,
      alignItems: 'flex-start',
    },
    label: {
      lineHeight: 20,
    },
    description: {
      color: design.mutedForeground,
      fontSize: design.labelSize - 1,
      lineHeight: 18,
    },
  })

  return styles
}

prepareStyles(createStyles)
