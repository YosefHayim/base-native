import { StyleSheet, View } from 'react-native'

import { type Design, prepareStyles, useStyles } from '../design/touchmade'
import { Text } from '../words-and-labels/text'
import {
  type NewPasswordFormProps,
  useNewPasswordForm,
} from './new-password-form-parts'
import { ScreenButton } from './screen-button'
import { ScreenNewPasswordField } from './screen-new-password-field'

// The new password with its rules, and the Save button.
export function NewPasswordForm(settings: NewPasswordFormProps) {
  const styles = useStyles(createStyles)
  const form = useNewPasswordForm(settings)

  const field = <ScreenNewPasswordField {...form.passwordField} />

  const saveButton = (
    <View>
      <View accessibilityLiveRegion="polite">
        {form.problem != null && (
          <Text style={styles.problem}>{form.problem}</Text>
        )}
      </View>

      <ScreenButton {...form.saveButton} />
    </View>
  )

  if (settings.placeParts != null) {
    return settings.placeParts({ field, saveButton })
  }

  return (
    <View style={[styles.form, settings.style]}>
      {field}
      {saveButton}
    </View>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    form: {
      gap: 16,
    },
    problem: {
      paddingBottom: 12,
      color: design.destructiveInk,
      fontSize: 14,
      lineHeight: 20,
    },
  })

  return styles
}

prepareStyles(createStyles)
