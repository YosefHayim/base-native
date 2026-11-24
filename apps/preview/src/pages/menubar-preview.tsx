import {
  Menubar,
  MenubarCheckboxItem,
  MenubarContent,
  MenubarGroup,
  MenubarItem,
  MenubarLabel,
  MenubarMenu,
  MenubarPortal,
  MenubarRadioGroup,
  MenubarRadioItem,
  MenubarSeparator,
  MenubarShortcut,
  MenubarSub,
  MenubarSubContent,
  MenubarSubTrigger,
  MenubarTrigger,
} from 'base-native/menubar'
import { useState } from 'react'

import copy from '@/copy/menubar.json'

const LAYOUT_CHOICES = [copy.compact, copy.comfortable]

function showLayoutChoice(choice: string) {
  return (
    <MenubarRadioItem key={choice} value={choice}>
      {choice}
    </MenubarRadioItem>
  )
}

export function MenubarPreview() {
  const [isBookmarksShown, setIsBookmarksShown] = useState(true)
  const [pickedLayout, setPickedLayout] = useState(copy.compact)

  function handleBookmarksChange(nextChecked: boolean) {
    setIsBookmarksShown(nextChecked)
  }

  function handleLayoutChange(picked: string) {
    setPickedLayout(picked)
  }

  return (
    <Menubar>
      <MenubarMenu>
        <MenubarTrigger>{copy.file}</MenubarTrigger>

        <MenubarPortal>
          <MenubarContent>
            <MenubarGroup>
              <MenubarItem>
                {copy.newTab}

                <MenubarShortcut>{copy.newTabShortcut}</MenubarShortcut>
              </MenubarItem>

              <MenubarCheckboxItem
                checked={isBookmarksShown}
                onCheckedChange={handleBookmarksChange}
              >
                {copy.showBookmarks}
              </MenubarCheckboxItem>

              <MenubarSeparator />

              <MenubarLabel>{copy.accountLabel}</MenubarLabel>

              <MenubarSub>
                <MenubarSubTrigger>{copy.share}</MenubarSubTrigger>

                <MenubarSubContent>
                  <MenubarItem>{copy.emailLink}</MenubarItem>
                </MenubarSubContent>
              </MenubarSub>
            </MenubarGroup>
          </MenubarContent>
        </MenubarPortal>
      </MenubarMenu>

      <MenubarMenu>
        <MenubarTrigger>{copy.view}</MenubarTrigger>

        <MenubarPortal>
          <MenubarContent>
            <MenubarRadioGroup
              onValueChange={handleLayoutChange}
              value={pickedLayout}
            >
              {LAYOUT_CHOICES.map(showLayoutChoice)}
            </MenubarRadioGroup>
          </MenubarContent>
        </MenubarPortal>
      </MenubarMenu>
    </Menubar>
  )
}
