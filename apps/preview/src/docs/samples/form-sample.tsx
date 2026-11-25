import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
} from 'base-native/form'
import { theme } from 'base-native/theme'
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
              placeholderTextColor={theme.mutedForeground}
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
    height: theme.controlHeight,
    width: '100%',
    paddingHorizontal: theme.fieldPaddingHorizontal,
    borderRadius: theme.radiusMedium,
    borderWidth: emailBorderWidth,
    borderColor: theme.destructive,
    backgroundColor: theme.background,
    color: theme.foreground,
    fontSize: theme.labelSize,
  },
})
