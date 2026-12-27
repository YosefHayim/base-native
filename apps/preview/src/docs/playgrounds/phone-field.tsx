import { PhoneField } from 'base-native/phone-field'

import copy from '@/copy/phone-field.json'

import {
  changesSetting,
  createPlayground,
} from '../playground-section/playground'

const fieldWidth = { width: 280 }

export const phoneFieldPlayground = createPlayground({
  control: PhoneField,
  apiRows: copy.api,
  importsByPath: {
    'base-native/phone-field': { PhoneField },
  },
  start: (
    <PhoneField
      label={copy.sampleLabel}
      style={fieldWidth}
      value={copy.sampleValue}
      onValueChange={changesSetting('value')}
    />
  ),
  leavesOut: ['defaultValue', 'defaultCountry'],
})
