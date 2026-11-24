import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  useFormField,
} from 'base-native/form'
import { theme } from 'base-native/theme'
import { StyleSheet, TextInput } from 'react-native'

import copy from '@/copy/form.json'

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
      placeholderTextColor={theme.mutedForeground}
      style={looks.input}
    />
  )
}

export function FormPreview() {
  return (
    <Form style={looks.form}>
      <FormField error={copy.fieldError} name={copy.fieldName}>
        <FormItem>
          <FormLabel>{copy.fieldLabel}</FormLabel>

          <FormControl>
            <EmailInput />
          </FormControl>

          <FormDescription>{copy.fieldDescription}</FormDescription>
          <FormMessage />
        </FormItem>
      </FormField>
    </Form>
  )
}

const looks = StyleSheet.create({
  form: {
    maxWidth: theme.dialogMaxWidth,
    width: FULL_WIDTH,
  },
  input: {
    height: theme.controlHeight,
    width: FULL_WIDTH,
    paddingHorizontal: theme.fieldPaddingHorizontal,
    borderRadius: theme.radiusMedium,
    borderWidth: inputBorderWidth,
    borderColor: theme.destructive,
    backgroundColor: theme.background,
    color: theme.foreground,
    fontSize: theme.labelSize,
  },
})
