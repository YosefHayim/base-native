import { Pressable, StyleSheet, View } from 'react-native'
import { TOUCH_SIDE } from '../../design/design/design'
import { type Design, prepareStyles, useStyles } from '../../design/touchmade'
import { Text } from '../../words-and-labels/text/text'
import { AgreementLine } from '../agreement-line'
import { ScreenButton } from '../screen-button'
import { ScreenField } from '../screen-field'
import { ScreenNewPasswordField } from '../screen-new-password-field'
import { type SignUpFormProps, useSignUpForm } from './parts'

// Name, email, a new password, the button and what you agree to.
export function SignUpForm(settings: SignUpFormProps) {
  const styles = useStyles(createStyles)
  const form = useSignUpForm(settings)

  return (
    <View style={[styles.form, settings.style]}>
      <View style={styles.fields}>
        <ScreenField {...form.nameField} keepsRoomForProblem />

        <View style={styles.email}>
          <ScreenField {...form.emailField} keepsRoomForProblem />

          <View accessibilityLiveRegion="polite">
            {form.emailSuggestion != null && (
              <Pressable
                accessibilityRole="button"
                style={styles.meantEmail}
                onPress={form.emailSuggestion.take}
              >
                <Text numberOfLines={1} style={styles.quietWords}>
                  {form.emailSuggestion.words}{' '}
                  <Text style={styles.link}>{form.emailSuggestion.email}</Text>
                </Text>
              </Pressable>
            )}
          </View>
        </View>

        <ScreenNewPasswordField {...form.passwordField} />
      </View>

      <View>
        <ScreenButton {...form.createButton} />

        <AgreementLine
          words={settings.words}
          onTerms={settings.onTerms}
          onPrivacy={settings.onPrivacy}
        />
      </View>
    </View>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    form: {
      gap: 28,
    },
    fields: {
      gap: 8,
    },
    // Its suggestion can be pressed in front of the next field.
    email: {
      zIndex: 1,
    },
    // Fills the line that stays free for a problem. The rest is room for a thumb.
    meantEmail: {
      position: 'absolute',
      bottom: -18,
      start: 0,
      maxWidth: '100%',
      minHeight: TOUCH_SIDE,
      justifyContent: 'flex-end',
      paddingBottom: 18,
    },
    quietWords: {
      color: design.mutedForeground,
      fontSize: 13,
      lineHeight: 18,
    },
    link: {
      color: design.foreground,
      fontSize: 13,
      fontWeight: '500',
      lineHeight: 18,
      textDecorationLine: 'underline',
    },
  })

  return styles
}

prepareStyles(createStyles)
