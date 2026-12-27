import { SplitButton } from 'base-native/split-button'

import copy from '@/copy/split-button.json'

import {
  changesSetting,
  changesSettingTo,
  createPlayground,
} from '../playground-section/playground'

export const splitButtonPlayground = createPlayground({
  control: SplitButton,
  apiRows: copy.api,
  importsByPath: { 'base-native/split-button': { SplitButton } },
  start: (
    <SplitButton
      actions={[
        { icon: 'copy', label: copy.sampleCopy },
        { icon: 'grid', label: copy.sampleTemplate },
      ]}
      label={copy.sampleLabel}
      open={false}
      onOpenChange={changesSetting('open')}
      onPress={changesSettingTo('open', false, 'handlePress')}
    />
  ),
  leavesOut: ['defaultOpen'],
  dataTypes: { actions: 'SplitButtonAction[]' },
})
