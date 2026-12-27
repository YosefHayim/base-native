import { design } from 'base-native/design'
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  useFormField,
} from 'base-native/form'
import { StyleSheet, TextInput } from 'react-native'

import copy from '@/copy/form.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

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

export function FormPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.fieldNote} title={copy.fieldTitle}>
        <SampleCase api={copy.errorApi} name={copy.errorName} span="half">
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
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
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
