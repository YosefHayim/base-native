import { Button } from 'base-native/button'
import { Item, ItemContent, ItemDescription, ItemTitle } from 'base-native/item'
import {
  Sheet,
  SheetBody,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from 'base-native/sheet'
import { View } from 'react-native'

import copy from '@/copy/sheet.json'

import {
  changesSetting,
  changesSettingTo,
  createPlayground,
} from '../playground-section/playground'

const placeList = { gap: 12 }

const openSheet = changesSettingTo('open', true, 'handleOpenPress')
const closeSheet = changesSettingTo('open', false, 'handleBookPress')

export const sheetPlayground = createPlayground({
  control: Sheet,
  apiRows: copy.api,
  importsByPath: {
    'base-native/button': { Button },
    'base-native/item': { Item, ItemContent, ItemDescription, ItemTitle },
    'base-native/sheet': {
      Sheet,
      SheetBody,
      SheetContent,
      SheetFooter,
      SheetHeader,
      SheetTitle,
    },
    'react-native': { View },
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
            <View style={placeList}>
              <Item size="sm" variant="outline">
                <ItemContent>
                  <ItemTitle>{copy.showcase.places[0]?.name}</ItemTitle>
                  <ItemDescription>
                    {copy.showcase.places[0]?.detail}
                  </ItemDescription>
                </ItemContent>
              </Item>
              <Item size="sm" variant="outline">
                <ItemContent>
                  <ItemTitle>{copy.showcase.places[1]?.name}</ItemTitle>
                  <ItemDescription>
                    {copy.showcase.places[1]?.detail}
                  </ItemDescription>
                </ItemContent>
              </Item>
            </View>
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
