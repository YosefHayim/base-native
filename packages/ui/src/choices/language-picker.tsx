import { useMemo } from 'react'
import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native'
import type { Design } from '../design/design'
import {
  prepareStyles,
  useStyles,
  useVibration,
} from '../design/design-provider'
import type { SomeWords } from '../design/language'
import { useLocale } from '../design/locale'
import { useIsInBuiltPage } from '../hooks/use-is-in-built-page'
import { useOwnValue } from '../hooks/use-own-value'
import { useWords } from '../hooks/use-words'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { ScreenButton } from '../screens/screen-button'
import { ScreenFrame } from '../screens/screen-frame'
import type { ScreenInsets } from '../screens/screen-insets'
import { Text } from '../words-and-labels/text'
import { LanguagePickerList } from './language-picker-list'
import { LanguagePage } from './language-picker-page'
import {
  describeLanguages,
  findPhoneLanguage,
  type PickerLanguage,
  type ShownLanguage,
} from './language-picker-rules'
import {
  englishLanguagePickerWords,
  type LanguagePickerWords,
} from './language-picker-words'

export type { PickerLanguage } from './language-picker-rules'
export { isRightToLeftLanguage } from './language-picker-rules'

interface LanguagePickerProps {
  // Codes such as de or pt-BR, or your own names for a language.
  languages: readonly (string | PickerLanguage)[]
  value?: string | null
  defaultValue?: string | null
  onValueChange?: (code: string) => void
  layout?: 'list' | 'screen'
  // Such as de-AT.
  phoneLanguage?: string
  showSearch?: boolean
  disabled?: boolean
  // The button under a whole screen.
  onContinue?: (code: string) => void
  onBack?: () => void
  insets?: ScreenInsets
  words?: SomeWords<LanguagePickerWords>
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

// A shorter list is read faster than a search is typed.
const MOST_WITHOUT_SEARCH = 7

export function LanguagePicker({
  languages,
  value,
  defaultValue = null,
  onValueChange,
  layout = 'list',
  phoneLanguage,
  showSearch = languages.length > MOST_WITHOUT_SEARCH,
  disabled = false,
  onContinue,
  onBack,
  insets,
  words: passedWords,
  style,
  entrance,
}: LanguagePickerProps) {
  const styles = useStyles(createStyles)
  const words = useWords(
    'languagePicker',
    englishLanguagePickerWords,
    passedWords,
  )
  const locale = useLocale()
  const vibrate = useVibration()
  const phoneLocale = usePhoneLocale(phoneLanguage)
  const [currentCode, setCurrentCode] = useOwnValue(value, defaultValue)

  const shownLanguages = useMemo(
    function describeAll() {
      return describeLanguages(languages, locale)
    },
    [languages, locale],
  )
  const firstLanguage = findPhoneLanguage(shownLanguages, phoneLocale)
  let chosenCode = currentCode

  // On a whole screen the language of the phone is already chosen, so most
  // people only press the button.
  if (chosenCode == null && layout == 'screen' && firstLanguage != null) {
    chosenCode = firstLanguage.code
  }

  const chosenLanguage = shownLanguages.find(function isChosen({ code }) {
    return code == chosenCode
  })

  function choose(code: string) {
    setCurrentCode(code)

    if (code != chosenCode) {
      vibrate('tick')
      onValueChange?.(code)
    }
  }

  const list = (
    <LanguagePickerList
      chosenCode={chosenCode}
      disabled={disabled}
      hasSearch={showSearch}
      languages={shownLanguages}
      phoneLanguage={firstLanguage}
      words={words}
      onChoose={choose}
    />
  )

  if (layout == 'list') {
    return (
      <Entrance preset={entrance} style={[styles.list, style]}>
        {list}
      </Entrance>
    )
  }

  return (
    <ScreenFrame
      words={{ back: words.back }}
      footer={
        <ContinueFooter
          disabled={disabled}
          language={chosenLanguage ?? null}
          words={words}
          onContinue={onContinue}
        />
      }
      insets={insets}
      onBack={onBack}
      style={style}
      title={words.title}
    >
      {list}
    </ScreenFrame>
  )
}

interface ContinueFooterProps {
  language: ShownLanguage | null
  disabled: boolean
  words: LanguagePickerWords
  onContinue: ((code: string) => void) | undefined
}

// Shows how the app will look before one goes on: the button speaks the chosen
// language, and the small page turns to the side where it starts.
function ContinueFooter({
  language,
  disabled,
  words,
  onContinue,
}: ContinueFooterProps) {
  const styles = useStyles(createStyles)
  let buttonLabel = words.goOn
  let sideWords = words.leftToRight

  if (language != null && language.continueLabel != '') {
    buttonLabel = language.continueLabel
  }

  if (language?.isRightToLeft) {
    sideWords = words.rightToLeft
  }

  function goOn() {
    if (language != null) {
      onContinue?.(language.code)
    }
  }

  return (
    <View style={styles.footer}>
      {language != null && (
        <View accessibilityLiveRegion="polite" style={styles.preview}>
          <LanguagePage isRightToLeft={language.isRightToLeft} />
          <View style={styles.previewWords}>
            <Text numberOfLines={1} style={styles.previewName}>
              {language.ownName}
            </Text>
            <Text style={styles.previewLine}>{sideWords}</Text>
          </View>
        </View>
      )}

      <ScreenButton
        disabled={disabled || language == null}
        label={buttonLabel}
        onPress={goOn}
      />
    </View>
  )
}

// A page that is built ahead of time doesn't know its visitor yet.
function usePhoneLocale(passedPhoneLanguage: string | undefined): string {
  const isInBuiltPage = useIsInBuiltPage()

  if (passedPhoneLanguage != null) {
    return passedPhoneLanguage
  }

  if (isInBuiltPage) {
    return ''
  }

  return new Intl.DateTimeFormat().resolvedOptions().locale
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
