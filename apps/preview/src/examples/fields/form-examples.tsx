import { StyleSheet, TextInput } from 'react-native'
import { design } from 'touchmade/design'
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  useFormField,
} from 'touchmade/form'

import copy from '@/copy/form.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

const FULL_WIDTH = '100%'
const inputBorderWidth = 1

function EmailInput() {
  const fieldShare = useFormField()

  return (
    <TextInput
      accessibilityLabel={copy.fieldLabel}
      defaultValue={copy.typedText}
      nativeID={fieldShare.id}
      placeholder={copy.placeholder}
      placeholderTextColor={design.mutedForeground}
      style={looks.input}
    />
  )
}

export function FormExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.fieldNote} title={copy.fieldTitle}>
        <ExampleCase api={copy.errorApi} name={copy.errorName} span="half">
          <Form entrance="none" style={looks.form}>
            <FormField error={copy.fieldError} name={copy.fieldName}>
              <FormItem>
                <FormLabel>{copy.fieldLabel}</FormLabel>

                <FormControl>
                  <EmailInput />
                </FormControl>

                <FormDescription>{copy.fieldDescription}</FormDescription>
              </FormItem>
            </FormField>
          </Form>
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

const looks = StyleSheet.create({
  form: {
    maxWidth: design.dialogMaxWidth,
    width: FULL_WIDTH,
  },
  input: {
    height: design.controlHeight,
    width: FULL_WIDTH,
    paddingHorizontal: design.fieldPaddingHorizontal,
    borderRadius: design.radiusMedium,
    borderWidth: inputBorderWidth,
    borderColor: design.destructive,
    backgroundColor: design.background,
    color: design.foreground,
    fontSize: design.labelSize,
  },
})
