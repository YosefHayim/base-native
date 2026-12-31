import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native'

import { type Design, prepareStyles, useStyles } from '../../design/touchmade'
import { Text } from '../../words-and-labels/text/text'
import { ScreenButton } from '../screen-button'
import { ScreenField } from '../screen-field'
import { ScreenTextArea } from '../screen-text-area'
import { ScreenUserNameField } from '../screen-user-name-field'
import {
  type ProfileFormProps,
  type ProfileFormState,
  useProfileForm,
} from './parts'

// Name, user name, a few words about you and the Save button.
export function ProfileForm(settings: ProfileFormProps) {
  const styles = useStyles(createStyles)
  const form = useProfileForm(settings)

  return (
    <View style={[styles.form, settings.style]}>
      <ProfileFields form={form} />
      <ProfileFormEnd form={form} />
    </View>
  )
}

interface ProfileFormPartProps {
  form: ProfileFormState
  style?: StyleProp<ViewStyle>
}

export function ProfileFields({ form, style }: ProfileFormPartProps) {
  const styles = useStyles(createStyles)

  return (
    <View style={[styles.fields, style]}>
      <ScreenField {...form.nameField} />
      <ScreenUserNameField {...form.userNameField} />
      <ScreenTextArea {...form.aboutField} />
    </View>
  )
}

// What a screen keeps above the keyboard: what is wrong and the buttons.
export function ProfileFormEnd({ form, style }: ProfileFormPartProps) {
  const styles = useStyles(createStyles)

  return (
    <View style={[styles.end, style]}>
      <View accessibilityLiveRegion="polite">
        {form.askedToStay && (
          <Text style={styles.unsaved}>{form.words.unsaved}</Text>
        )}
        {form.screenProblem != null && (
          <Text style={styles.problem}>{form.screenProblem}</Text>
        )}
      </View>
      <ScreenButton
        isWaiting={form.saveButton.waiting}
        label={form.saveButton.label}
        onPress={form.saveButton.onPress}
      />
      {form.askedToStay && (
        <ScreenButton
          label={form.words.leave}
          variant="outline"
          onPress={form.leave}
        />
      )}
    </View>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    form: {
      gap: 28,
    },
    fields: {
      gap: 14,
    },
    end: {
      gap: 12,
    },
    unsaved: {
      color: design.foreground,
      fontSize: 15,
      lineHeight: 21,
    },
    problem: {
      color: design.destructiveInk,
      fontSize: 15,
      lineHeight: 21,
    },
  })

  return styles
}

prepareStyles(createStyles)
