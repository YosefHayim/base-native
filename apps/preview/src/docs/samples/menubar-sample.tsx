import { Menubar, MenubarMenu, MenubarTrigger } from 'base-native/menubar'

import copy from '@/copy/menubar.json'

export function MenubarSample() {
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
