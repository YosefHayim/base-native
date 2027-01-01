import { Button } from 'touchmade/button'
import { Dialog } from 'touchmade/dialog'
import {
  changesSetting,
  changesSettingTo,
  createPlayground,
} from '@/docs/playground-section/playground'
import copy from './words.json'

const openDialog = changesSettingTo('open', true, 'handleOpenPress')
const closeDialog = changesSettingTo('open', false, 'handleClosePress')

export const dialogPlayground = createPlayground({
  control: Dialog,
  apiRows: copy.api,
  importsByPath: {
    'touchmade/button': { Button },
    'touchmade/dialog': { Dialog },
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
