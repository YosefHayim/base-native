import { useEffect, useRef, useState } from 'react'
import {
  type KeyDownEvent,
  Platform,
  Pressable,
  StyleSheet,
  View,
  type ViewInstance,
} from 'react-native'
import type { Design } from '../../design/design/design'
import {
  prepareStyles,
  useDesign,
  useStyles,
} from '../../design/design-provider'
import { SearchBar } from '../../fields/search-bar/search-bar'
import { CheckMark } from '../../icons/check-mark'
import { ArrowLeftIcon } from '../../icons/single/arrow-left-glyph'
import { Text } from '../../words-and-labels/text/text'
import { type ShownLanguage, searchLanguages } from './rules'
import type { LanguagePickerWords } from './words'

interface LanguagePickerListProps {
  languages: readonly ShownLanguage[]
  // The one of the phone stands above all others.
  phoneLanguage: ShownLanguage | null
  chosenCode: string | null
  hasSearch: boolean
  disabled: boolean
  words: LanguagePickerWords
  onChoose: (code: string) => void
}

interface LanguageRowProps {
  language: ShownLanguage
  isChosen: boolean
  isTabStop: boolean
  shouldFocus: boolean
  disabled: boolean
  words: LanguagePickerWords
  onChoose: (code: string) => void
  onKeyDown: (event: KeyDownEvent) => void
  onFocusTaken: () => void
}

// Only a browser knows a mouse that stands over a row.
interface RowFace {
  pressed: boolean
  hovered?: boolean | undefined
}

export function LanguagePickerList({
  languages,
  phoneLanguage,
  chosenCode,
  hasSearch,
  disabled,
  words,
  onChoose,
}: LanguagePickerListProps) {
  const styles = useStyles(createStyles)
  const [typed, setTyped] = useState('')
  const [focusedCode, setFocusedCode] = useState('')

  const foundLanguages = searchLanguages(languages, typed)
  const isSearching = foundLanguages != languages
  const otherLanguages = foundLanguages.filter(function isOther(language) {
    return isSearching || language != phoneLanguage
  })
  const rowLanguages = [...otherLanguages]

  if (phoneLanguage != null && isSearching == false) {
    rowLanguages.unshift(phoneLanguage)
  }

  // The Tab key stops once in the list, and the arrow keys go on from there.
  const tabStop =
    rowLanguages.find(function isChosen({ code }) {
      return code == chosenCode
    }) ?? rowLanguages[0]

  function chooseFirstFound() {
    const [firstFound] = foundLanguages

    if (isSearching && firstFound != null) {
      onChoose(firstFound.code)
    }
  }

  function moveWithKeys(event: KeyDownEvent, language: ShownLanguage) {
    const place = rowLanguages.indexOf(language)
    const placesByKey = new Map([
      ['ArrowDown', place + 1],
      ['ArrowUp', place - 1],
      ['Home', 0],
      ['End', rowLanguages.length - 1],
    ])
    const nextPlace = placesByKey.get(event.nativeEvent.key)

    if (nextPlace == null) {
      return
    }

    event.preventDefault()

    const nextLanguage = rowLanguages[nextPlace]

    if (nextLanguage != null) {
      setFocusedCode(nextLanguage.code)
      onChoose(nextLanguage.code)
    }
  }

  function showLanguage(language: ShownLanguage) {
    return (
      <LanguageRow
        disabled={disabled}
        isChosen={language.code == chosenCode}
        isTabStop={language == tabStop}
        key={language.code}
        language={language}
        shouldFocus={language.code == focusedCode}
        words={words}
        onChoose={onChoose}
        onFocusTaken={function forgetFocus() {
          setFocusedCode('')
        }}
        onKeyDown={function moveFromHere(event) {
          moveWithKeys(event, language)
        }}
      />
    )
  }

  return (
    <View style={styles.frame}>
      {hasSearch && (
        <SearchBar
          disabled={disabled}
          entrance="none"
          placeholder={words.searchLanguages}
          showCancel={false}
          size="lg"
          value={typed}
          onChangeText={setTyped}
          onSubmit={chooseFirstFound}
        />
      )}

      <View
        accessibilityLabel={words.allLanguages}
        accessibilityRole="radiogroup"
        style={styles.groups}
      >
        {phoneLanguage != null && isSearching == false && (
          <View>
            <Text style={styles.heading}>{words.phoneLanguage}</Text>
            {showLanguage(phoneLanguage)}
          </View>
        )}

        {otherLanguages.length > 0 && (
          <View>
            {phoneLanguage != null && isSearching == false && (
              <Text style={styles.heading}>{words.allLanguages}</Text>
            )}
            {otherLanguages.map(showLanguage)}
          </View>
        )}

        {foundLanguages.length == 0 && (
          <Text accessibilityLiveRegion="polite" style={styles.empty}>
            {words.nothingFound.replace('{typed}', typed.trim())}
          </Text>
        )}
      </View>
    </View>
  )
}

function LanguageRow({
  language,
  isChosen,
  isTabStop,
  shouldFocus,
  disabled,
  words,
  onChoose,
  onKeyDown,
  onFocusTaken,
}: LanguageRowProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const row = useRef<ViewInstance>(null)
  const { code, ownName, translatedName, isRightToLeft } = language
  const spokenParts = [ownName]

  if (translatedName != ownName) {
    spokenParts.push(translatedName)
  }

  if (isRightToLeft) {
    spokenParts.push(words.rightToLeft)
  }

  useEffect(
    function takeFocus() {
      if (shouldFocus) {
        row.current?.focus()
        onFocusTaken()
      }
    },
    [shouldFocus, onFocusTaken],
  )

  function pickRowLook({ pressed, hovered = false }: RowFace) {
    return [
      styles.row,
      hovered && styles.pointedRow,
      isChosen && styles.chosenRow,
      pressed && styles.pressedRow,
      disabled && styles.disabledRow,
    ]
  }

  return (
    <Pressable
      accessibilityLabel={spokenParts.join(', ')}
      accessibilityRole="radio"
      aria-checked={isChosen}
      aria-disabled={disabled}
      disabled={disabled}
      onKeyDown={onKeyDown}
      onPress={function choose() {
        onChoose(code)
      }}
      ref={row}
      style={pickRowLook}
      tabIndex={pickTabIndex(isTabStop)}
    >
      <View style={styles.names}>
        <Text numberOfLines={1} style={styles.ownName}>
          {ownName}
        </Text>
        {translatedName != ownName && (
          <Text numberOfLines={1} style={styles.translatedName}>
            {translatedName}
          </Text>
        )}
      </View>

      {isRightToLeft && <RightToLeftSign />}

      <View style={styles.checkRoom}>
        {isChosen && <CheckMark color={design.primaryInk} />}
      </View>
    </Pressable>
  )
}

const FROM_THE_LEFT = { direction: 'ltr' } as const

// Lines of text that start at the right, with an arrow the way one reads. It
// looks the same in every app, so it is never turned around.
function RightToLeftSign() {
  const styles = useStyles(createStyles)

  return (
    <View
      dir="ltr"
      style={[styles.sign, Platform.OS != 'web' && FROM_THE_LEFT]}
    >
      <ArrowLeftIcon color="mutedForeground" height={14} width={14} />
      <View style={styles.signLines}>
        <View style={styles.signLine} />
        <View style={[styles.signLine, styles.shortSignLine]} />
      </View>
    </View>
  )
}

function pickTabIndex(isTabStop: boolean): 0 | -1 {
  if (isTabStop) {
    return 0
  }

  return -1
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    frame: {
      gap: design.dialogGap,
    },
    groups: {
      gap: design.dialogGap,
      // The words stand under the search field, and the rows go past them.
      marginHorizontal: -ROW_INSET,
    },
    heading: {
      paddingHorizontal: ROW_INSET,
      paddingBottom: design.captionGap,
      color: design.mutedForeground,
      fontSize: 13,
      fontWeight: '500',
      lineHeight: 18,
    },
    row: {
      minHeight: 56,
      flexDirection: 'row',
      alignItems: 'center',
      gap: design.dialogGap,
      paddingHorizontal: ROW_INSET,
      paddingVertical: 7,
      borderRadius: design.radiusLarge,
      borderCurve: 'continuous',
    },
    pointedRow: {
      backgroundColor: design.accent,
    },
    chosenRow: {
      backgroundColor: design.secondary,
    },
    pressedRow: {
      backgroundColor: design.secondaryPressed,
    },
    disabledRow: {
      opacity: design.disabledOpacity,
    },
    // Not as wide as the row, or a browser puts Hebrew at its far end.
    names: {
      flex: 1,
      alignItems: 'flex-start',
    },
    ownName: {
      maxWidth: '100%',
      color: design.foreground,
      fontSize: design.bodySize,
      fontWeight: '500',
      lineHeight: 22,
    },
    translatedName: {
      maxWidth: '100%',
      color: design.mutedForeground,
      fontSize: 13,
      lineHeight: 18,
    },
    checkRoom: {
      width: 16,
      alignItems: 'center',
    },
    sign: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 3,
    },
    signLines: {
      alignItems: 'flex-end',
      gap: 3,
    },
    signLine: {
      width: 12,
      height: 1.5,
      borderRadius: 1,
      backgroundColor: design.mutedForeground,
    },
    shortSignLine: {
      width: 7,
    },
    empty: {
      paddingHorizontal: ROW_INSET,
      paddingVertical: design.dialogPadding,
      color: design.mutedForeground,
      fontSize: design.labelSize,
      lineHeight: 20,
      textAlign: 'center',
    },
  })

  return styles
}

const ROW_INSET = 12

prepareStyles(createStyles)
