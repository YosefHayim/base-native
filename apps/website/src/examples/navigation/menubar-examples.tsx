import { useState } from 'react'
import {
  Menubar,
  MenubarCheckboxItem,
  MenubarContent,
  MenubarGroup,
  MenubarItem,
  MenubarLabel,
  MenubarMenu,
  MenubarRadioGroup,
  MenubarRadioItem,
  MenubarSeparator,
  MenubarShortcut,
  MenubarSub,
  MenubarSubContent,
  MenubarSubTrigger,
  MenubarTrigger,
} from 'touchmade/menubar'

import copy from '@/copy/menubar.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

const LAYOUT_CHOICES = [copy.compact, copy.comfortable]

function showLayoutChoice(choice: string) {
  return (
    <MenubarRadioItem key={choice} value={choice}>
      {choice}
    </MenubarRadioItem>
  )
}

export function MenubarExamples() {
  const [isBookmarksShown, setIsBookmarksShown] = useState(true)
  const [pickedLayout, setPickedLayout] = useState(copy.compact)

  function handleBookmarksChange(nextChecked: boolean) {
    setIsBookmarksShown(nextChecked)
  }

  function handleLayoutChange(picked: string) {
    setPickedLayout(picked)
  }

  return (
    <ExampleBoard>
      <ExampleGroup note={copy.menusNote} title={copy.menusTitle}>
        <ExampleCase api={copy.menusApi} name={copy.menusName} span="half">
          <Menubar entrance="none">
            <MenubarMenu>
              <MenubarTrigger>{copy.file}</MenubarTrigger>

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
            </MenubarMenu>

            <MenubarMenu>
              <MenubarTrigger>{copy.view}</MenubarTrigger>

              <MenubarContent>
                <MenubarRadioGroup
                  value={pickedLayout}
                  onValueChange={handleLayoutChange}
                >
                  {LAYOUT_CHOICES.map(showLayoutChoice)}
                </MenubarRadioGroup>
              </MenubarContent>
            </MenubarMenu>
          </Menubar>
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}
