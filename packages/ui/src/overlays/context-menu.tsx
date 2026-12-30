import { useStyles } from '../design/touchmade'
import {
  type ContextMenuContentProps,
  ContextMenuPanel,
} from './context-menu-parts'
import { describePanelLooks } from './panel-looks'

export { ContextMenu, ContextMenuTrigger } from './context-menu-parts'

export {
  MenuCheckboxItem as ContextMenuCheckboxItem,
  MenuGroup as ContextMenuGroup,
  MenuItem as ContextMenuItem,
  MenuLabel as ContextMenuLabel,
  MenuRadioGroup as ContextMenuRadioGroup,
  MenuRadioItem as ContextMenuRadioItem,
  MenuSeparator as ContextMenuSeparator,
  MenuShortcut as ContextMenuShortcut,
  MenuSub as ContextMenuSub,
  MenuSubContent as ContextMenuSubContent,
  MenuSubTrigger as ContextMenuSubTrigger,
} from './panel-menu'

export function ContextMenuContent({
  style,
  ...settings
}: ContextMenuContentProps) {
  const { rows } = useStyles(describePanelLooks)

  return <ContextMenuPanel {...settings} style={[rows, style]} />
}
