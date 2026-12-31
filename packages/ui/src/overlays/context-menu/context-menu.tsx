import { useStyles } from '../../design/touchmade'
import { describePanelLooks } from '../panel-looks'
import { type ContextMenuContentProps, ContextMenuPanel } from './parts'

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
} from '../panel-menu'
export { ContextMenu, ContextMenuTrigger } from './parts'

export function ContextMenuContent({
  style,
  ...settings
}: ContextMenuContentProps) {
  const { rows } = useStyles(describePanelLooks)

  return <ContextMenuPanel {...settings} style={[rows, style]} />
}
