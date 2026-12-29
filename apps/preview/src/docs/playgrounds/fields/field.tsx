import { Field, FieldDescription, FieldLabel } from 'touchmade/field'
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
} from 'touchmade/input-group'
import { Switch } from 'touchmade/switch'

import copy from '@/copy/field.json'

import { createPlayground } from '@/docs/playground-section/playground'

const fieldWidth = { width: 300, maxWidth: '100%' } as const

export const fieldPlayground = createPlayground({
  control: Field,
  apiRows: copy.api,
  otherKitParts: [InputGroupAddon, InputGroupText, Switch],
  importsByPath: {
    'touchmade/field': { Field, FieldDescription, FieldLabel },
    'touchmade/input-group': { InputGroup, InputGroupInput },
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
