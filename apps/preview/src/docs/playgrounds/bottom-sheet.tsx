import { BottomSheet } from 'base-native/bottom-sheet'
import { Button } from 'base-native/button'
import { Item, ItemContent, ItemDescription, ItemTitle } from 'base-native/item'

import copy from '@/copy/bottom-sheet.json'

import {
  changesSetting,
  changesSettingTo,
  createPlayground,
} from '../playground-section/playground'

const openSheet = changesSettingTo('open', true, 'handleOpenPress')
const closeSheet = changesSettingTo('open', false, 'handleBookPress')

export const bottomSheetPlayground = createPlayground({
  control: BottomSheet,
  apiRows: copy.api,
  importsByPath: {
    'base-native/bottom-sheet': { BottomSheet },
    'base-native/button': { Button },
    'base-native/item': { Item, ItemContent, ItemDescription, ItemTitle },
  },
  start: (
    <>
      <Button label={copy.showcase.trigger} onPress={openSheet} />
      <BottomSheet
        open={false}
        title={copy.showcase.sheetTitle}
        closeLabel={copy.close}
        bottomInset={0}
        footer={<Button label={copy.showcase.book} onPress={closeSheet} />}
        onOpenChange={changesSetting('open')}
      >
        <Item>
          <ItemContent>
            <ItemTitle>{copy.showcase.places[0]?.name}</ItemTitle>
            <ItemDescription>{copy.showcase.places[0]?.detail}</ItemDescription>
          </ItemContent>
        </Item>
        <Item>
          <ItemContent>
            <ItemTitle>{copy.showcase.places[1]?.name}</ItemTitle>
            <ItemDescription>{copy.showcase.places[1]?.detail}</ItemDescription>
          </ItemContent>
        </Item>
      </BottomSheet>
    </>
  ),
  leavesOut: ['stop', 'defaultStop'],
  kinds: { bottomInset: { type: 'number', least: 0, most: 48, step: 8 } },
})
