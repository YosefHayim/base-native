import { StyleSheet, View } from 'react-native'

import { type Design, prepareStyles, useStyles } from '../design/touchmade'
import { Entrance } from '../motion/entrance'
import { ScreenButton } from '../screens/screen-button'
import { ScreenFrame } from '../screens/screen-frame'
import { Text } from '../words-and-labels/text'
import { LanguagePickerList } from './language-picker-list'
import { LanguagePage } from './language-picker-page'
import {
  type LanguagePickerProps,
  useLanguagePicker,
} from './language-picker-parts'

export type { PickerLanguage } from './language-picker-rules'
export { isRightToLeftLanguage } from './language-picker-rules'

export function LanguagePicker(settings: LanguagePickerProps) {
  const { insets, onBack, style, entrance } = settings
  const styles = useStyles(createStyles)
  const picker = useLanguagePicker(settings)
  const language = picker.chosenLanguage

  const list = <LanguagePickerList {...picker.listSettings} />

  if (picker.layout == 'list') {
    return (
      <Entrance preset={entrance} style={[styles.list, style]}>
        {list}
      </Entrance>
    )
  }

  // Under the list, a small page shows how the app will look.
  const footer = (
    <View style={styles.footer}>
      {language != null && (
        <View accessibilityLiveRegion="polite" style={styles.preview}>
          <LanguagePage isRightToLeft={language.isRightToLeft} />
          <View style={styles.previewWords}>
            <Text numberOfLines={1} style={styles.previewName}>
              {language.ownName}
            </Text>
            <Text style={styles.previewLine}>{picker.sideWords}</Text>
          </View>
        </View>
      )}

      <ScreenButton
        disabled={picker.isButtonDisabled}
        label={picker.buttonLabel}
        onPress={picker.goOn}
      />
    </View>
  )

  return (
    <ScreenFrame
      words={{ back: picker.words.back }}
      footer={footer}
      insets={insets}
      onBack={onBack}
      style={style}
      title={picker.words.title}
    >
      {list}
    </ScreenFrame>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    list: {
      alignSelf: 'stretch',
    },
    footer: {
      gap: design.dialogGap,
    },
    preview: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: design.dialogGap,
    },
    previewWords: {
      flex: 1,
      alignItems: 'flex-start',
    },
    previewName: {
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '600',
      lineHeight: 20,
    },
    previewLine: {
      color: design.mutedForeground,
      fontSize: 13,
      lineHeight: 18,
    },
  })

  return styles
}

prepareStyles(createStyles)
