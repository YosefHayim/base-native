import { Button } from 'base-native/button'
import { Dialog } from 'base-native/dialog'

import copy from '@/copy/dialog.json'
import en from '@/en.json'

import {
  changesSetting,
  changesSettingTo,
  createPlayground,
} from '../playground-section/playground'

const openDialog = changesSettingTo('open', true, 'handleOpenPress')
const closeDialog = changesSettingTo('open', false, 'handleClosePress')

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
        description={copy.playgroundMessage}
        open={false}
        title={copy.cardTitle}
        onOpenChange={changesSetting('open')}
      >
        <Button label={copy.save} onPress={closeDialog} />
      </Dialog>
    </>
  ),
})
