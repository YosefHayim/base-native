import { design } from 'base-native/design'
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from 'base-native/field'
import { InputGroup, InputGroupInput } from 'base-native/input-group'
import { StyleSheet } from 'react-native'

import copy from '@/copy/field.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

const fieldErrors = [{ message: copy.fieldError }]

export function FieldPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.layoutNote} title={copy.layoutTitle}>
        <SampleCase
          api={copy.verticalApi}
          name={copy.verticalCaption}
          span="half"
        >
          <Field entrance="none" style={looks.field}>
            <FieldLabel>{copy.fieldLabel}</FieldLabel>
            <InputGroup entrance="none">
              <InputGroupInput placeholder={copy.fieldPlaceholder} />
            </InputGroup>
            <FieldDescription>{copy.fieldDescription}</FieldDescription>
          </Field>
        </SampleCase>

        <SampleCase api={copy.invalidApi} name={copy.invalidName} span="half">
          <Field
            entrance="none"
            invalid
            orientation="vertical"
            style={looks.field}
          >
            <FieldLabel>{copy.fieldLabel}</FieldLabel>
            <InputGroup entrance="none" invalid>
              <InputGroupInput placeholder={copy.fieldPlaceholder} />
            </InputGroup>
            <FieldError errors={fieldErrors} />
          </Field>
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}

const looks = StyleSheet.create({
  field: {
    maxWidth: design.dialogMaxWidth,
    width: '100%',
  },
})
