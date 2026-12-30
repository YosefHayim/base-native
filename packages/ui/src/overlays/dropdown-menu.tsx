import { StyleSheet, View } from 'react-native'

import { type Design, prepareStyles, useStyles } from '../design/touchmade'
import {
  type DropdownMenuContentProps,
  DropdownMenuOpener,
  DropdownMenuPanel,
  type DropdownMenuProps,
  DropdownMenuState,
  type DropdownMenuTriggerProps,
} from './dropdown-menu-parts'
import { describePanelLooks } from './panel-looks'
import { PanelWords } from './panel-row'

export {
  MenuCheckboxItem as DropdownMenuCheckboxItem,
  MenuGroup as DropdownMenuGroup,
  MenuItem as DropdownMenuItem,
  MenuLabel as DropdownMenuLabel,
  MenuRadioGroup as DropdownMenuRadioGroup,
  MenuRadioItem as DropdownMenuRadioItem,
  MenuSeparator as DropdownMenuSeparator,
  MenuShortcut as DropdownMenuShortcut,
  MenuSub as DropdownMenuSub,
  MenuSubContent as DropdownMenuSubContent,
  MenuSubTrigger as DropdownMenuSubTrigger,
} from './panel-menu'

export function DropdownMenu({
  children,
  style,
  ...settings
}: DropdownMenuProps) {
  const styles = useStyles(createStyles)

  return (
    <DropdownMenuState {...settings}>
      <View style={[styles.root, style]}>{children}</View>
    </DropdownMenuState>
  )
}

export function DropdownMenuTrigger({
  children,
  style,
  ...settings
}: DropdownMenuTriggerProps) {
  const styles = useStyles(createStyles)

  return (
    <DropdownMenuOpener {...settings} style={[styles.trigger, style]}>
      <PanelWords>{children}</PanelWords>
    </DropdownMenuOpener>
  )
}

export function DropdownMenuContent({
  style,
  ...settings
}: DropdownMenuContentProps) {
  const { rows } = useStyles(describePanelLooks)

  return <DropdownMenuPanel {...settings} style={[rows, style]} />
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    root: {
      alignItems: 'flex-start',
      flexDirection: 'column',
    },
    trigger: {
      alignSelf: 'flex-start',
      justifyContent: 'center',
      minHeight: design.controlHeight,
    },
  })

  return styles
}

prepareStyles(createStyles)
