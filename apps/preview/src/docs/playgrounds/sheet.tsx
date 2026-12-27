import { Button } from 'base-native/button'
import {
  Item,
  ItemContent,
  ItemDescription,
  ItemSeparator,
  ItemTitle,
} from 'base-native/item'
import {
  Sheet,
  SheetBody,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from 'base-native/sheet'

import copy from '@/copy/sheet.json'

import {
  changesSetting,
  changesSettingTo,
  createPlayground,
} from '../playground-section/playground'

// The names start where the title of the sheet starts.
const placeRow = { paddingHorizontal: 0 }

const openSheet = changesSettingTo('open', true, 'handleOpenPress')
const closeSheet = changesSettingTo('open', false, 'handleBookPress')

export const sheetPlayground = createPlayground({
  control: Sheet,
  apiRows: copy.api,
  importsByPath: {
    'base-native/button': { Button },
    'base-native/item': {
      Item,
      ItemContent,
      ItemDescription,
      ItemSeparator,
      ItemTitle,
    },
    'base-native/sheet': {
      Sheet,
      SheetBody,
      SheetContent,
      SheetFooter,
      SheetHeader,
      SheetTitle,
    },
  },
  start: (
    <>
      <Button label={copy.showcase.trigger} onPress={openSheet} />
      <Sheet open={false} onOpenChange={changesSetting('open')}>
        <SheetContent side="bottom">
          <SheetHeader>
            <SheetTitle>{copy.showcase.sheetTitle}</SheetTitle>
          </SheetHeader>
          <SheetBody>
            <Item size="sm" style={placeRow}>
              <ItemContent>
                <ItemTitle>{copy.showcase.places[0]?.name}</ItemTitle>
                <ItemDescription>
                  {copy.showcase.places[0]?.detail}
                </ItemDescription>
              </ItemContent>
            </Item>
            <ItemSeparator />
            <Item size="sm" style={placeRow}>
              <ItemContent>
                <ItemTitle>{copy.showcase.places[1]?.name}</ItemTitle>
                <ItemDescription>
                  {copy.showcase.places[1]?.detail}
                </ItemDescription>
              </ItemContent>
            </Item>
          </SheetBody>
          <SheetFooter>
            <Button label={copy.showcase.book} onPress={closeSheet} />
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </>
  ),
  leavesOut: ['defaultOpen'],
  alsoTries: [
    'SheetContent side',
    'SheetContent size',
    'SheetContent showCloseButton',
    'SheetContent closeLabel',
    'SheetBody scrollable',
  ],
})
