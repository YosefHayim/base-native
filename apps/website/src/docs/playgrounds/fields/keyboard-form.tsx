import { KeyboardForm } from 'touchmade/keyboard-form'
import { NumberField } from 'touchmade/number-field'
import { PhoneField } from 'touchmade/phone-field'
import { TextField } from 'touchmade/text-field'

import copy from '@/copy/keyboard-form.json'

import { createPlayground } from '@/docs/playground-section/playground'

const screenSize = { width: 300, height: 260 }

export const keyboardFormPlayground = createPlayground({
  control: KeyboardForm,
  apiRows: copy.api,
  otherKitParts: [TextField],
  importsByPath: {
    'touchmade/keyboard-form': { KeyboardForm },
    'touchmade/number-field': { NumberField },
    'touchmade/phone-field': { PhoneField },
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
