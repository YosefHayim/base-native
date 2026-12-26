import { Button } from 'base-native/button'
import { Dialog } from 'base-native/dialog'

import copy from '@/copy/dialog.json'
import en from '@/en.json'

import {
  changesSetting,
  changesSettingTo,
  createPlayground,
} from '../playground-section/playground'

const openDialog = changesSettingTo('isOpen', true, 'handleOpenPress')
const closeDialog = changesSettingTo('isOpen', false, 'handleClosePress')

export const dialogPlayground = createPlayground({
  control: Dialog,
  apiRows: en.dialogApi,
  importsByPath: {
    'base-native/button': { Button },
    'base-native/dialog': { Dialog },
  },
  start: (
    <>
      <Button label={copy.open} onPress={openDialog} />
      <Dialog
        closeLabel={copy.close}
        isOpen={false}
        message={copy.playgroundMessage}
        title={copy.cardTitle}
        onOpenChange={changesSetting('isOpen')}
      >
        <Button label={copy.save} onPress={closeDialog} />
      </Dialog>
    </>
  ),
})
