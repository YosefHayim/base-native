import {
  Menubar,
  MenubarContent,
  MenubarItem,
  MenubarMenu,
  MenubarShortcut,
  MenubarTrigger,
} from 'touchmade/menubar'

import copy from '@/copy/menubar.json'

import { createPlayground } from '@/docs/playground-section/playground'

export const menubarPlayground = createPlayground({
  control: Menubar,
  apiRows: copy.api,
  importsByPath: {
    'touchmade/menubar': {
      Menubar,
      MenubarContent,
      MenubarItem,
      MenubarMenu,
      MenubarShortcut,
      MenubarTrigger,
    },
  },
  start: (
    <Menubar>
      <MenubarMenu>
        <MenubarTrigger>{copy.file}</MenubarTrigger>
        <MenubarContent>
          <MenubarItem>
            {copy.newTab}
            <MenubarShortcut>{copy.newTabShortcut}</MenubarShortcut>
          </MenubarItem>
          <MenubarItem>{copy.emailLink}</MenubarItem>
        </MenubarContent>
      </MenubarMenu>
      <MenubarMenu>
        <MenubarTrigger>{copy.view}</MenubarTrigger>
        <MenubarContent>
          <MenubarItem>{copy.compact}</MenubarItem>
          <MenubarItem>{copy.comfortable}</MenubarItem>
        </MenubarContent>
      </MenubarMenu>
    </Menubar>
  ),
  alsoTries: ['MenubarContent align'],
})
