import { Pressable, StyleSheet, View } from 'react-native'
import { TOUCH_SIDE } from '../../design/design/design'
import { drawInsideRing } from '../../design/inside-ring'
import {
  type Design,
  prepareStyles,
  useDesign,
  useStyles,
} from '../../design/touchmade'
import { Icon } from '../../icons/icon/icon'
import { Text } from '../../words-and-labels/text/text'
import { ScreenButton } from '../screen-button'
import { ScreenField } from '../screen-field'
import { PasswordEye, type SignInFormProps, useSignInForm } from './parts'

// Email, password, "Forgot password?" and the Sign in button.
export function SignInForm(settings: SignInFormProps) {
  const design = useDesign()
  const styles = useStyles(createStyles)
  const form = useSignInForm(settings)

  return (
    <View style={[styles.form, settings.style]}>
      <ScreenField {...form.emailField} keepsRoomForProblem />

      <ScreenField
        {...form.passwordField}
        keepsRoomForProblem
        end={
          <PasswordEye
            label={form.eye.label}
            style={styles.eye}
            onPress={form.eye.press}
          >
            <Icon
              color={design.mutedForeground}
              height={20}
              name={form.eye.icon}
              width={20}
            />
          </PasswordEye>
        }
      />

      {form.forgot != null && (
        <Pressable
          accessibilityRole="button"
          style={styles.forgot}
          onPress={form.forgot.press}
        >
          <Text style={styles.forgotWords}>{form.forgot.words}</Text>
        </Pressable>
      )}

      <View style={styles.signIn}>
        <ScreenButton {...form.signInButton} />
      </View>
    </View>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    form: {
      gap: 8,
    },
    eye: {
      width: 50,
      height: 50,
      alignItems: 'center',
      justifyContent: 'center',
      ...drawInsideRing(design.radiusLarge),
    },
    forgot: {
      // The line that stays free for a problem already parts it from the field.
      marginTop: -14,
      minHeight: TOUCH_SIDE,
      alignSelf: 'flex-start',
      justifyContent: 'center',
      paddingVertical: 10,
    },
    forgotWords: {
      color: design.foreground,
      fontSize: 15,
      fontWeight: '600',
      lineHeight: 21,
    },
    signIn: {
      marginTop: 4,
    },
  })

  return styles
}

prepareStyles(createStyles)
