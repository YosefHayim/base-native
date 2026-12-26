import { Button } from 'base-native/button'
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from 'base-native/drawer'

import copy from '@/copy/drawer.json'

import {
  changesSetting,
  changesSettingTo,
  createPlayground,
} from '../playground-section/playground'

const openDrawer = changesSettingTo('open', true, 'handleOpenPress')
const closeDrawer = changesSettingTo('open', false, 'handleClosePress')

export const drawerPlayground = createPlayground({
  control: Drawer,
  apiRows: copy.api,
  importsByPath: {
    'base-native/button': { Button },
    'base-native/drawer': {
      Drawer,
      DrawerContent,
      DrawerDescription,
      DrawerFooter,
      DrawerHeader,
      DrawerTitle,
    },
  },
  start: (
    <>
      <Button label={copy.showcase.trigger} onPress={openDrawer} />
      <Drawer open={false} onOpenChange={changesSetting('open')}>
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle>{copy.showcase.drink}</DrawerTitle>
            <DrawerDescription>{copy.showcase.price}</DrawerDescription>
          </DrawerHeader>
          <DrawerFooter>
            <Button label={copy.showcase.done} onPress={closeDrawer} />
            <Button
              label={copy.cancel}
              variant="outline"
              onPress={closeDrawer}
            />
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    </>
  ),
  leavesOut: ['defaultOpen'],
})
