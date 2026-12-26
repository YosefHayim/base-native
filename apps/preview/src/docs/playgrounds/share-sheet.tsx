import { Button } from 'base-native/button'
import { ShareSheet } from 'base-native/share-sheet'

import copy from '@/copy/share-sheet.json'

import {
  changesSetting,
  changesSettingTo,
  createPlayground,
} from '../playground-section/playground'

export const shareSheetPlayground = createPlayground({
  control: ShareSheet,
  apiRows: copy.api,
  importsByPath: {
    'base-native/button': { Button },
    'base-native/share-sheet': { ShareSheet },
  },
  dataTypes: { targets: 'ShareTarget[]' },
  start: (
    <>
      <Button
        label={copy.open}
        onPress={changesSettingTo('open', true, 'handleOpenPress')}
      />
      <ShareSheet
        onOpenChange={changesSetting('open')}
        open={false}
        people={[{ id: 'noa', name: copy.noa }]}
        targets={[{ id: 'mail', label: copy.mail, icon: 'mail' }]}
        title={copy.recipe}
        url={copy.address}
      />
    </>
  ),
})
