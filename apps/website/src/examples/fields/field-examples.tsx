import { StyleSheet } from 'react-native'
import { design } from 'touchmade/design'
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from 'touchmade/field'
import { InputGroup, InputGroupInput } from 'touchmade/input-group'

import copy from '@/copy/field.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

const fieldErrors = [{ message: copy.fieldError }]

export function FieldExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.layoutNote} title={copy.layoutTitle}>
        <ExampleCase
          api={copy.verticalApi}
          name={copy.verticalCaption}
          span="half"
        >
          <Field entrance="none" style={styles.field}>
            <FieldLabel>{copy.fieldLabel}</FieldLabel>
            <InputGroup entrance="none">
              <InputGroupInput placeholder={copy.fieldPlaceholder} />
            </InputGroup>
            <FieldDescription>{copy.fieldDescription}</FieldDescription>
          </Field>
        </ExampleCase>

        <ExampleCase api={copy.invalidApi} name={copy.invalidName} span="half">
          <Field
            entrance="none"
            invalid
            orientation="vertical"
            style={styles.field}
          >
            <FieldLabel>{copy.fieldLabel}</FieldLabel>
            <InputGroup entrance="none" invalid>
              <InputGroupInput placeholder={copy.fieldPlaceholder} />
            </InputGroup>
            <FieldError errors={fieldErrors} />
          </Field>
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

const styles = StyleSheet.create({
  field: {
    maxWidth: design.dialogMaxWidth,
    width: '100%',
  },
})
