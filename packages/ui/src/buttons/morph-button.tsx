import { StyleSheet, View } from 'react-native'

import { type Design, prepareStyles, useStyles } from '../design/touchmade'
import { Icon } from '../icons/icon'
import { describePanelLooks } from '../overlays/panel-looks'
import { PanelRow, PanelWords } from '../overlays/panel-row'
import { Text } from '../words-and-labels/text'
import { Button } from './button'
import {
  MorphButtonBox,
  type MorphButtonItem,
  type MorphButtonProps,
  type MorphMenuContents,
  type MorphPanelContents,
} from './morph-button-parts'
import { PANEL_PADDING } from './morph-button-window'

export type { MorphButtonItem } from './morph-button-parts'

// The button itself becomes its menu, a small form or a question, and goes back
// into its shape.
export function MorphButton({ style, ...settings }: MorphButtonProps) {
  const styles = useStyles(createStyles)

  return (
    <MorphButtonBox
      {...settings}
      style={[styles.outside, style]}
      buttonStyle={styles.button}
      outlineStyle={styles.outline}
      pressedStyle={styles.pressed}
      disabledStyle={styles.disabled}
      coveredStyle={styles.covered}
      menuWidth={MENU_WIDTH}
      formWidth={FORM_WIDTH}
      renderMenu={function showMenu(menu) {
        return <MorphMenu {...menu} />
      }}
      renderPanel={function showPanel(panel) {
        return <MorphPanel {...panel} />
      }}
    />
  )
}

function MorphMenu({ items, hasTitle, onClose }: MorphMenuContents) {
  const styles = useStyles(createStyles)
  const rowLooks = useStyles(describePanelLooks)

  function showItem(item: MorphButtonItem) {
    const isDestructive = item.variant == 'destructive'
    let ink: 'foreground' | 'destructiveInk' = 'foreground'

    if (isDestructive) {
      ink = 'destructiveInk'
    }

    function chooseItem() {
      item.onPress?.()
      onClose()
    }

    return (
      <PanelRow
        disabled={item.disabled == true}
        key={item.id}
        onPress={chooseItem}
        role="menuitem"
        style={styles.menuRow}
      >
        {item.icon != null && (
          <Icon color={ink} height={18} name={item.icon} width={18} />
        )}
        <PanelWords style={isDestructive && rowLooks.wordsDestructive}>
          {item.label}
        </PanelWords>
      </PanelRow>
    )
  }

  return (
    <View style={[styles.menu, hasTitle && styles.menuUnderTitle]}>
      {items.map(showItem)}
    </View>
  )
}

function MorphPanel({
  description,
  children,
  confirmLabel,
  isConfirmDisabled,
  cancelLabel,
  isDestructive,
  onConfirm,
  onClose,
}: MorphPanelContents) {
  const styles = useStyles(createStyles)
  let confirmVariant: 'primary' | 'destructive' = 'primary'

  if (isDestructive) {
    confirmVariant = 'destructive'
  }

  return (
    <View style={styles.panel}>
      {description != null && (
        <Text style={styles.description}>{description}</Text>
      )}

      {children != null && <View style={styles.children}>{children}</View>}

      {confirmLabel != null && (
        <View style={styles.buttons}>
          <Button
            entrance="none"
            label={cancelLabel}
            onPress={onClose}
            size="lg"
            style={styles.panelButton}
            variant="secondary"
          />
          <Button
            disabled={isConfirmDisabled}
            entrance="none"
            label={confirmLabel}
            onPress={onConfirm}
            size="lg"
            style={styles.panelButton}
            variant={confirmVariant}
          />
        </View>
      )}
    </View>
  )
}

const MENU_WIDTH = 220
const FORM_WIDTH = 300

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    outside: {
      alignSelf: 'flex-start',
    },
    button: {
      borderRadius: design.radiusMedium,
      borderCurve: 'continuous',
    },
    outline: {
      boxShadow: `inset 0 0 0 1px ${design.border}`,
    },
    pressed: {
      transform: [{ scale: 0.98 }],
    },
    disabled: {
      opacity: design.disabledOpacity,
    },
    covered: {
      opacity: 0,
    },
    menu: {
      padding: design.captionGap,
    },
    menuUnderTitle: {
      marginTop: 4,
    },
    menuRow: {
      gap: 12,
      paddingHorizontal: 10,
    },
    panel: {
      gap: 14,
      paddingTop: 4,
      paddingBottom: PANEL_PADDING,
      paddingHorizontal: PANEL_PADDING,
    },
    description: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
      lineHeight: design.labelSize * 1.45,
    },
    children: {
      gap: 12,
      paddingTop: 4,
    },
    buttons: {
      flexDirection: 'row',
      gap: 8,
    },
    panelButton: {
      flex: 1,
    },
  })

  return styles
}

prepareStyles(createStyles)
