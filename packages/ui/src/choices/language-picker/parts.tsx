// How a language picker works. How it looks is in language-picker.tsx.
import { useMemo } from 'react'
import type { StyleProp, ViewStyle } from 'react-native'

import { useVibration } from '../design/design-provider'
import type { SomeWords } from '../design/language'
import { useLocale } from '../design/locale'
import { useIsInBuiltPage } from '../hooks/use-is-in-built-page'
import { useOwnValue } from '../hooks/use-own-value'
import { useWords } from '../hooks/use-words'
import type { EntrancePreset } from '../motion/entrance'
import type { ScreenInsets } from '../screens/screen-insets'
import {
  describeLanguages,
  findPhoneLanguage,
  type PickerLanguage,
} from './language-picker-rules'
import {
  englishLanguagePickerWords,
  type LanguagePickerWords,
} from './language-picker-words'

export interface LanguagePickerProps {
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

export function useLanguagePicker({
  languages,
  value,
  defaultValue = null,
  onValueChange,
  layout = 'list',
  phoneLanguage,
  showSearch = languages.length > MOST_WITHOUT_SEARCH,
  disabled = false,
  onContinue,
  words: passedWords,
}: LanguagePickerProps) {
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

  const chosenLanguage =
    shownLanguages.find(function isChosen({ code }) {
      return code == chosenCode
    }) ?? null

  function choose(code: string) {
    setCurrentCode(code)

    if (code != chosenCode) {
      vibrate('tick')
      onValueChange?.(code)
    }
  }

  // Shows how the app will look before one goes on: the button speaks the
  // chosen language, and the small page turns to the side where it starts.
  let buttonLabel = words.goOn
  let sideWords = words.leftToRight

  if (chosenLanguage != null && chosenLanguage.continueLabel != '') {
    buttonLabel = chosenLanguage.continueLabel
  }

  if (chosenLanguage?.isRightToLeft) {
    sideWords = words.rightToLeft
  }

  function goOn() {
    if (chosenLanguage != null) {
      onContinue?.(chosenLanguage.code)
    }
  }

  return {
    words,
    layout,
    chosenLanguage,
    buttonLabel,
    sideWords,
    isButtonDisabled: disabled || chosenLanguage == null,
    goOn,
    listSettings: {
      chosenCode,
      disabled,
      hasSearch: showSearch,
      languages: shownLanguages,
      phoneLanguage: firstLanguage,
      words,
      onChoose: choose,
    },
  }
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
