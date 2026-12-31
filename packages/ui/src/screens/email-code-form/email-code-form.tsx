import { StyleSheet, View } from 'react-native'

import { type Design, prepareStyles, useStyles } from '../design/touchmade'
import { Text } from '../words-and-labels/text'
import { EmailCodeField } from './email-code-field'
import {
  type EmailCodeFormProps,
  useEmailCodeForm,
} from './email-code-form-parts'
import { ScreenButton } from './screen-button'
import { ScreenSendAgain } from './screen-send-again'

// The boxes for the code, what is said about it, "Send a new code" and the
// Continue button.
export function EmailCodeForm(settings: EmailCodeFormProps) {
  const styles = useStyles(createStyles)
  const form = useEmailCodeForm(settings)

  const fields = (
    <View style={styles.answer}>
      <EmailCodeField {...form.codeField} />

      <View accessibilityLiveRegion="polite" style={styles.news}>
        {form.problem != null && (
          <Text style={styles.problemWords}>{form.problem}</Text>
        )}
        {form.rightWords != null && (
          <Text style={styles.goodWords}>{form.rightWords}</Text>
        )}
        {form.sentWords != null && (
          <Text style={styles.goodWords}>{form.sentWords}</Text>
        )}
      </View>

      {form.sendAgain != null && <ScreenSendAgain {...form.sendAgain} />}
    </View>
  )

  const checkButton = <ScreenButton {...form.checkButton} />

  if (settings.placeParts != null) {
    return settings.placeParts({ fields, checkButton })
  }

  return (
    <View style={[styles.form, settings.style]}>
      {fields}
      {checkButton}
    </View>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    form: {
      gap: 16,
    },
    answer: {
      gap: 8,
    },
    // Keeps room for one line, so nothing jumps when words come.
    news: {
      minHeight: 21,
    },
    problemWords: {
      color: design.destructiveInk,
      fontSize: 15,
      lineHeight: 21,
    },
    goodWords: {
      color: design.foreground,
      fontSize: 15,
      lineHeight: 21,
    },
  })

  return styles
}

prepareStyles(createStyles)
