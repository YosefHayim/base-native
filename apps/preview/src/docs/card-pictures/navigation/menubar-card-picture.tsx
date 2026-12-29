import { Menubar, MenubarMenu, MenubarTrigger } from 'touchmade/menubar'

import copy from '@/copy/menubar.json'

export function MenubarCardPicture() {
  return <Menubar entrance="none">{menuLabels.map(showMenuLabel)}</Menubar>
}

function showMenuLabel(label: string) {
  return (
    <MenubarMenu key={label}>
      <MenubarTrigger>{label}</MenubarTrigger>
    </MenubarMenu>
  )
}

const menuLabels = [copy.file, copy.view]
