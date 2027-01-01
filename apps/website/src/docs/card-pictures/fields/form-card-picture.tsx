import { StyleSheet, TextInput } from 'react-native'
import { design } from 'touchmade/design'
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
} from 'touchmade/form'

import copy from '@/copy/form.json'

export function FormCardPicture() {
  return (
    <Form entrance="none" style={styles.form}>
      <FormField error={copy.fieldError} name={copy.fieldName}>
        <FormItem>
          <FormLabel>{copy.fieldLabel}</FormLabel>

          <FormControl>
            <TextInput
              accessibilityLabel={copy.fieldLabel}
              defaultValue={copy.typedText}
              placeholder={copy.placeholder}
              placeholderTextColor={design.mutedForeground}
              style={styles.email}
            />
          </FormControl>

          <FormDescription>{copy.fieldDescription}</FormDescription>
        </FormItem>
      </FormField>
    </Form>
  )
}

const styles = StyleSheet.create({
  form: {
    width: '100%',
  },
  email: {
    height: design.controlHeight,
    width: '100%',
    paddingHorizontal: design.fieldPaddingHorizontal,
    borderRadius: design.radiusMedium,
    borderWidth: 1,
    borderColor: design.destructive,
    backgroundColor: design.background,
    color: design.foreground,
    fontSize: design.labelSize,
  },
})
