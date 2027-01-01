import { MenuButton, MenuButtonItem } from 'touchmade/menu-button'

import copy from '@/copy/menu-button.json'

import {
  changesSetting,
  createPlayground,
} from '@/docs/playground-section/playground'

export const menuButtonPlayground = createPlayground({
  control: MenuButton,
  apiRows: copy.api,
  importsByPath: { 'touchmade/menu-button': { MenuButton, MenuButtonItem } },
  start: (
    <MenuButton
      iconSize={24}
      label={copy.menu}
      open={false}
      onOpenChange={changesSetting('open')}
    >
      <MenuButtonItem label={copy.treatments} note={copy.treatmentsNote} />
      <MenuButtonItem label={copy.book} />
      <MenuButtonItem label={copy.findUs} note={copy.findUsNote} />
    </MenuButton>
  ),
  leavesOut: ['defaultOpen'],
})
