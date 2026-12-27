import { KeyboardForm } from 'base-native/keyboard-form'
import { NumberField } from 'base-native/number-field'
import { PhoneField } from 'base-native/phone-field'

import copy from '@/copy/keyboard-form.json'

import { createPlayground } from '../playground-section/playground'

const screenSize = { width: 300, height: 260 }

export const keyboardFormPlayground = createPlayground({
  control: KeyboardForm,
  apiRows: copy.api,
  importsByPath: {
    'base-native/keyboard-form': { KeyboardForm },
    'base-native/number-field': { NumberField },
    'base-native/phone-field': { PhoneField },
  },
  start: (
    <KeyboardForm bar="while-typing" style={screenSize}>
      <PhoneField
        defaultCountry="PT"
        defaultValue={copy.phoneValue}
        label={copy.phoneLabel}
      />
      <NumberField label={copy.doorLabel} placeholder={copy.doorPlaceholder} />
    </KeyboardForm>
  ),
})
