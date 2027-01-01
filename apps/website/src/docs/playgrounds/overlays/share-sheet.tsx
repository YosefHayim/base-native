import { Button } from 'touchmade/button'
import { ShareSheet } from 'touchmade/share-sheet'

import copy from '@/copy/share-sheet.json'

import { giveFace } from '@/docs/example-apps/example-people'
import {
  changesSetting,
  changesSettingTo,
  createPlayground,
} from '@/docs/playground-section/playground'

export const shareSheetPlayground = createPlayground({
  control: ShareSheet,
  apiRows: copy.api,
  importsByPath: {
    'touchmade/button': { Button },
    'touchmade/share-sheet': { ShareSheet },
  },
  dataTypes: { people: 'SharePerson[]', targets: 'ShareTarget[]' },
  start: (
    <>
      <Button
        label={copy.open}
        onPress={changesSettingTo('open', true, 'handleOpenPress')}
      />
      <ShareSheet
        onOpenChange={changesSetting('open')}
        open={false}
        people={[giveFace({ id: 'noa', name: copy.noa })]}
        targets={[{ id: 'mail', label: copy.mail, icon: 'mail' }]}
        title={copy.recipe}
        url={copy.address}
      />
    </>
  ),
})
