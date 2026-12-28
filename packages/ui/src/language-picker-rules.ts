import {
  LANGUAGE_NAMES,
  SIMPLIFIED_CHINESE,
  TRADITIONAL_CHINESE,
} from './language-picker-names'

export interface PickerLanguage {
  // Such as de, pt-BR or zh-Hant.
  code: string
  // In the language itself: Deutsch. The kit knows the common ones.
  ownName?: string
  // In the language of the app: German.
  translatedName?: string
  // The word on the button of a whole screen: Weiter.
  continueLabel?: string
}

export interface ShownLanguage {
  code: string
  ownName: string
  translatedName: string
  // Empty for a language that the kit doesn't know.
  continueLabel: string
  isRightToLeft: boolean
  // Everything somebody may type to find it.
  searchWords: readonly string[]
}

const RIGHT_TO_LEFT_LANGUAGES = [
  'ar',
  'ckb',
  'dv',
  'fa',
  'he',
  'ps',
  'sd',
  'ug',
  'ur',
  'yi',
]

const PLACES_WITH_TRADITIONAL_CHINESE = ['TW', 'HK', 'MO']

const FIRST_ACCENT = '\u0300'
const LAST_ACCENT = '\u036f'

export function describeLanguages(
  languages: readonly (string | PickerLanguage)[],
  locale: string | undefined,
): readonly ShownLanguage[] {
  const translateName = createTranslator(locale)

  return languages.map(function describeLanguage(language) {
    let chosen: PickerLanguage

    if (typeof language == 'string') {
      chosen = { code: language }
    } else {
      chosen = language
    }

    const { code } = chosen
    const known = LANGUAGE_NAMES.find(function hasCode(name) {
      return name.code == code
    })
    const englishName = known?.englishName ?? code
    const ownName = chosen.ownName ?? known?.ownName ?? code
    let translatedName =
      chosen.translatedName ?? translateName(code, englishName)

    // Spanish calls itself "español", which says nothing under "Español".
    if (translatedName.toLowerCase() == ownName.toLowerCase()) {
      translatedName = ownName
    }

    return {
      code,
      ownName,
      translatedName,
      continueLabel: chosen.continueLabel ?? known?.goOn ?? '',
      isRightToLeft: isRightToLeftLanguage(code),
      searchWords: [ownName, translatedName, englishName, code].map(foldWords),
    }
  })
}

export function isRightToLeftLanguage(code: string): boolean {
  return RIGHT_TO_LEFT_LANGUAGES.includes(readBaseCode(code))
}

// The language of the phone in this list. A phone in Austrian German gets
// German, and one in Taiwan gets the traditional Chinese letters.
export function findPhoneLanguage(
  languages: readonly ShownLanguage[],
  phoneLocale: string,
): ShownLanguage | null {
  const exactLanguage = languages.find(function isExact(language) {
    return language.code.toLowerCase() == phoneLocale.toLowerCase()
  })

  if (exactLanguage != null) {
    return exactLanguage
  }

  const relatedLanguages = languages.filter(function isRelated(language) {
    return readBaseCode(language.code) == readBaseCode(phoneLocale)
  })

  if (readBaseCode(phoneLocale) == 'zh') {
    const script = readChineseScript(phoneLocale)
    const sameScript = relatedLanguages.find(function hasScript(language) {
      return readChineseScript(language.code) == script
    })

    return sameScript ?? null
  }

  const plainLanguage = relatedLanguages.find(function isPlain(language) {
    return language.code == readBaseCode(language.code)
  })

  return plainLanguage ?? relatedLanguages[0] ?? null
}

// Names that start with the typed words come first.
export function searchLanguages(
  languages: readonly ShownLanguage[],
  typed: string,
): readonly ShownLanguage[] {
  const search = foldWords(typed)

  if (search == '') {
    return languages
  }

  const startingLanguages = languages.filter(function startsWithIt(language) {
    return language.searchWords.some(function wordStarts(word) {
      return word.startsWith(search)
    })
  })

  const otherLanguages = languages.filter(function onlyHasIt(language) {
    const hasSearch = language.searchWords.some(function wordHasIt(word) {
      return word.includes(search)
    })

    return hasSearch && startingLanguages.includes(language) == false
  })

  return [...startingLanguages, ...otherLanguages]
}

function readBaseCode(code: string): string {
  const [baseCode = code] = code.split('-')

  return baseCode.toLowerCase()
}

function readChineseScript(code: string) {
  const parts = code.split('-')

  if (parts.includes(TRADITIONAL_CHINESE)) {
    return TRADITIONAL_CHINESE
  }

  const isTraditionalPlace = parts.some(function writesTraditional(part) {
    return PLACES_WITH_TRADITIONAL_CHINESE.includes(part)
  })

  if (isTraditionalPlace && parts.includes(SIMPLIFIED_CHINESE) == false) {
    return TRADITIONAL_CHINESE
  }

  return SIMPLIFIED_CHINESE
}

// 'Français' and 'francais' are the same word for a search.
function foldWords(words: string): string {
  let foldedWords = ''

  for (const character of words.normalize('NFD')) {
    const isAccent = character >= FIRST_ACCENT && character <= LAST_ACCENT

    if (isAccent == false) {
      foldedWords = foldedWords + character
    }
  }

  return foldedWords.trim().toLowerCase()
}

// In an English app the names are the kit's own. In another one the phone
// translates them, where it can.
function createTranslator(locale: string | undefined) {
  function keepEnglish(_code: string, englishName: string) {
    return englishName
  }

  const isEnglish = locale == null || readBaseCode(locale) == 'en'

  if (isEnglish || 'DisplayNames' in Intl == false) {
    return keepEnglish
  }

  const displayNames = new Intl.DisplayNames(locale, { type: 'language' })

  return function translate(code: string, englishName: string) {
    const translatedName = displayNames.of(code)

    if (translatedName == null || translatedName == code) {
      return englishName
    }

    return translatedName
  }
}
