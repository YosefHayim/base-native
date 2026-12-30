import { Pressable, StyleSheet, View } from 'react-native'

import { type Design, prepareStyles, useStyles } from '../design/touchmade'
import { Text } from '../words-and-labels/text'
import {
  type ForgotPasswordFormProps,
  useForgotPasswordForm,
} from './forgot-password-form-parts'
import { ScreenButton } from './screen-button'
import { ScreenField } from './screen-field'

// The email, the button that sends the link and, for a mistyped address,
// "Did you mean".
export function ForgotPasswordForm(settings: ForgotPasswordFormProps) {
  const styles = useStyles(createStyles)
  const form = useForgotPasswordForm(settings)

  const field = (
    <View>
      <ScreenField {...form.emailField} />

      {/* A mistyped address never gets the link, and the screen may not say so. */}
      <View accessibilityLiveRegion="polite">
        {form.suggestion != null && (
          <Pressable
            accessibilityRole="button"
            style={styles.suggestion}
            onPress={form.suggestion.take}
          >
            <Text style={styles.quietWords}>
              {form.suggestion.words}{' '}
              <Text style={styles.suggestedEmail}>{form.suggestion.email}</Text>
            </Text>
          </Pressable>
        )}
      </View>
    </View>
  )

  const sendButton = <ScreenButton {...form.sendButton} />

  if (settings.placeParts != null) {
    return settings.placeParts({ field, sendButton })
  }

  return (
    <View style={[styles.form, settings.style]}>
      {field}
      {sendButton}
    </View>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    form: {
      gap: 16,
    },
    suggestion: {
      minHeight: 44,
      justifyContent: 'center',
      marginTop: 4,
    },
    suggestedEmail: {
      color: design.foreground,
      fontWeight: '600',
      textDecorationLine: 'underline',
    },
    quietWords: {
      color: design.mutedForeground,
      fontSize: 15,
      lineHeight: 21,
    },
  })

  return styles
}

prepareStyles(createStyles)
