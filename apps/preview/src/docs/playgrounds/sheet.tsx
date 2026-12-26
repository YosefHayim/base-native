import { Button } from 'base-native/button'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from 'base-native/sheet'

import copy from '@/copy/sheet.json'

import {
  changesSetting,
  changesSettingTo,
  createPlayground,
} from '../playground-section/playground'

const openSheet = changesSettingTo('open', true, 'handleOpenPress')
const closeSheet = changesSettingTo('open', false, 'handleSavePress')

export const sheetPlayground = createPlayground({
  control: Sheet,
  apiRows: copy.api,
  importsByPath: {
    'base-native/button': { Button },
    'base-native/sheet': {
      Sheet,
      SheetContent,
      SheetDescription,
      SheetHeader,
      SheetTitle,
    },
  },
  start: (
    <>
      <Button label={copy.trigger} onPress={openSheet} />
      <Sheet open={false} onOpenChange={changesSetting('open')}>
        <SheetContent>
          <SheetHeader>
            <SheetTitle>{copy.sheetTitle}</SheetTitle>
            <SheetDescription>{copy.sheetDescription}</SheetDescription>
          </SheetHeader>
          <Button label={copy.save} onPress={closeSheet} />
        </SheetContent>
      </Sheet>
    </>
  ),
  leavesOut: ['defaultOpen'],
  alsoTries: [
    'SheetContent side',
    'SheetContent size',
    'SheetContent showCloseButton',
  ],
})
