import { StyleSheet } from 'react-native'

import { type Design, prepareStyles, useStyles } from '../../design/touchmade'
import { PANEL_GAP } from '../../overlays/floating-panel/rules'
import { describePanelLooks } from '../../overlays/panel-looks'
import { PanelWords } from '../../overlays/panel-row'
import {
  MenubarButton,
  type MenubarContentProps,
  type MenubarMenuProps,
  MenubarPanel,
  type MenubarProps,
  MenubarRow,
  MenubarSlot,
  type MenubarTriggerProps,
} from './parts'

export {
  MenuCheckboxItem as MenubarCheckboxItem,
  MenuGroup as MenubarGroup,
  MenuItem as MenubarItem,
  MenuLabel as MenubarLabel,
  MenuRadioGroup as MenubarRadioGroup,
  MenuRadioItem as MenubarRadioItem,
  MenuSeparator as MenubarSeparator,
  MenuShortcut as MenubarShortcut,
  MenuSub as MenubarSub,
  MenuSubContent as MenubarSubContent,
  MenuSubTrigger as MenubarSubTrigger,
} from '../../overlays/panel-menu'

export function Menubar({ style, ...settings }: MenubarProps) {
  const styles = useStyles(createStyles)

  return <MenubarRow {...settings} style={[styles.bar, style]} />
}

export function MenubarMenu({ children, style }: MenubarMenuProps) {
  const styles = useStyles(createStyles)

  return <MenubarSlot style={[styles.menu, style]}>{children}</MenubarSlot>
}

export function MenubarTrigger({ children, style }: MenubarTriggerProps) {
  const styles = useStyles(createStyles)

  return (
    <MenubarButton
      look={styles.trigger}
      openStyle={styles.triggerOpen}
      style={style}
    >
      <PanelWords style={styles.triggerWords}>{children}</PanelWords>
    </MenubarButton>
  )
}

export function MenubarContent({
  align = 'start',
  alignOffset = -BAR_EDGE,
  sideOffset = PANEL_GAP + BAR_EDGE,
  style,
  children,
}: MenubarContentProps) {
  const { rows } = useStyles(describePanelLooks)

  return (
    <MenubarPanel
      align={align}
      alignOffset={alignOffset}
      sideOffset={sideOffset}
      style={[rows, style]}
    >
      {children}
    </MenubarPanel>
  )
}

const BAR_INSET = 2
const BAR_BORDER_WIDTH = 1

// The panel keeps its distance to the bar and not to the word in it.
const BAR_EDGE = BAR_INSET + BAR_BORDER_WIDTH

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    bar: {
      alignItems: 'stretch',
      backgroundColor: design.background,
      borderColor: design.border,
      borderRadius: design.radiusMedium,
      borderWidth: BAR_BORDER_WIDTH,
      flexDirection: 'row',
      gap: BAR_INSET,
      height: design.controlHeight,
      padding: BAR_INSET,
    },
    menu: {
      justifyContent: 'center',
    },
    trigger: {
      borderRadius: design.radiusMedium,
      justifyContent: 'center',
      paddingHorizontal: design.buttonPaddingExtraSmall,
      paddingVertical: design.captionGap,
    },
    triggerOpen: {
      backgroundColor: design.accent,
    },
    triggerWords: {
      fontWeight: '500',
    },
  })

  return styles
}

prepareStyles(createStyles)
