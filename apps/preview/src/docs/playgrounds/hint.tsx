import { Button } from 'base-native/button'
import { Hint } from 'base-native/hint'

import copy from '@/copy/hint.json'

import {
  changesSetting,
  changesSettingTo,
  createPlayground,
} from '../playground-section/playground'

const openHint = changesSettingTo('open', true, 'handleExportPress')

export const hintPlayground = createPlayground({
  control: Hint,
  apiRows: copy.api,
  importsByPath: {
    'base-native/button': { Button },
    'base-native/hint': { Hint },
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
