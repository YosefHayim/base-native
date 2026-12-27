import { design } from 'base-native/design'
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
} from 'base-native/form'
import { StyleSheet, TextInput } from 'react-native'

import copy from '@/copy/form.json'

export function FormSample() {
  return (
    <Form entrance="none" style={looks.form}>
      <FormField error={copy.fieldError} name={copy.fieldName}>
        <FormItem>
          <FormLabel>{copy.fieldLabel}</FormLabel>

          <FormControl>
            <TextInput
              accessibilityLabel={copy.fieldLabel}
              defaultValue={copy.typedText}
              placeholder={copy.placeholder}
              placeholderTextColor={design.mutedForeground}
              style={looks.email}
            />
          </FormControl>

          <FormDescription>{copy.fieldDescription}</FormDescription>
        </FormItem>
      </FormField>
    </Form>
  )
}

const emailBorderWidth = 1

const looks = StyleSheet.create({
  form: {
    width: '100%',
  },
  email: {
    height: design.controlHeight,
    width: '100%',
    paddingHorizontal: design.fieldPaddingHorizontal,
    borderRadius: design.radiusMedium,
    borderWidth: emailBorderWidth,
    borderColor: design.destructive,
    backgroundColor: design.background,
    color: design.foreground,
    fontSize: design.labelSize,
  },
})
