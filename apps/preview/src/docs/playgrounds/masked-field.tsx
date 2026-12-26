import { MaskedField } from 'base-native/masked-field'

import copy from '@/copy/masked-field.json'

import {
  changesSetting,
  createPlayground,
} from '../playground-section/playground'

export const maskedFieldPlayground = createPlayground({
  control: MaskedField,
  apiRows: copy.api,
  importsByPath: { 'base-native/masked-field': { MaskedField } },
  start: (
    <MaskedField
      kind="phone"
      label={copy.phone}
      placeholder={copy.phonePlaceholder}
      value={copy.showcasePhone}
      onChangeText={changesSetting('value')}
    />
  ),
  leavesOut: ['value'],
})
