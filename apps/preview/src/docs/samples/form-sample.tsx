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

import { FittedSample } from './sample-frame'

export function FormSample() {
  return (
    <FittedSample sampleHeight={formSampleHeight} sampleWidth={formSampleWidth}>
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
    </FittedSample>
  )
}

// The control sets a font size and no line height. The system font adds 3.
const systemLineExtra = 3
const labelLineHeight = theme.labelSize + systemLineExtra
const formTextLineCount = 2
const formGapCount = 2
const formSampleWidth = theme.dialogMaxWidth
const formSampleHeight =
  labelLineHeight * formTextLineCount +
  theme.captionGap * formGapCount +
  theme.controlHeight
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
