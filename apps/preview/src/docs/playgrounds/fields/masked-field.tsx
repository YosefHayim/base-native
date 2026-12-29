import { MaskedField } from 'touchmade/masked-field'

import copy from '@/copy/masked-field.json'

import {
  changesSetting,
  createPlayground,
} from '@/docs/playground-section/playground'

export const maskedFieldPlayground = createPlayground({
  control: MaskedField,
  apiRows: copy.api,
  importsByPath: { 'touchmade/masked-field': { MaskedField } },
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
