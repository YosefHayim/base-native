import { Field, FieldDescription, FieldLabel } from 'base-native/field'
import { InputGroup, InputGroupInput } from 'base-native/input-group'

import copy from '@/copy/field.json'

import { createPlayground } from '../playground-section/playground'

const fieldWidth = { width: 300, maxWidth: '100%' } as const

export const fieldPlayground = createPlayground({
  control: Field,
  apiRows: copy.api,
  importsByPath: {
    'base-native/field': { Field, FieldDescription, FieldLabel },
    'base-native/input-group': { InputGroup, InputGroupInput },
  },
  start: (
    <Field style={fieldWidth}>
      <FieldLabel>{copy.fieldLabel}</FieldLabel>
      <InputGroup>
        <InputGroupInput placeholder={copy.fieldPlaceholder} />
      </InputGroup>
      <FieldDescription>{copy.fieldDescription}</FieldDescription>
    </Field>
  ),
})
