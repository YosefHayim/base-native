import { Button } from 'touchmade/button'
import { Hint } from 'touchmade/hint'

import copy from '@/copy/hint.json'

import {
  changesSetting,
  changesSettingTo,
  createPlayground,
} from '@/docs/playground-section/playground'

const openHint = changesSettingTo('open', true, 'handleExportPress')

export const hintPlayground = createPlayground({
  control: Hint,
  apiRows: copy.api,
  importsByPath: {
    'touchmade/button': { Button },
    'touchmade/hint': { Hint },
  },
  start: (
    <Hint
      message={copy.showcase.tip}
      open={false}
      onOpenChange={changesSetting('open')}
    >
      <Button label={copy.showcase.exportWords} onPress={openHint} />
    </Hint>
  ),
  leavesOut: ['defaultOpen'],
})
