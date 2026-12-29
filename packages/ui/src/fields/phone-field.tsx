import { useEffect, useId, useMemo, useRef, useState } from 'react'
import {
  Pressable,
  StyleSheet,
  type TextInputChangeEvent,
  type TextInputInstance,
  View,
  type ViewInstance,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareLooks, useDesign, useLooks } from '../design/design-provider'
import { Text, TextInput } from '../design/text'
import { useWords } from '../hooks/use-words'
import { ChevronDownMark } from '../icons/marks'
import {
  describeField,
  readTypedCaret,
  TypedFieldFrame,
  type TypedFieldProps,
  useNumberAlign,
  useTypedCaret,
} from './number-field-frame'
import { PHONE_COUNTRIES, type PhoneCountry } from './phone-field-countries'
import { CountryFlag, PhoneCountryList } from './phone-field-country-list'
import {
  findPhoneCountry,
  formatPhoneDigits,
  pickPlaceholder,
  readPhoneValue,
  typePhone,
  writePhoneValue,
} from './phone-field-rules'

interface PhoneFieldWords {
  searchCountries: string
  noCountryFound: string
  country: string
  closeList: string
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    phoneField: PhoneFieldWords
  }
}

const englishWords = {
  searchCountries: 'Search countries',
  noCountryFound: 'No country found',
  // Only heard, with a screen reader.
  country: 'Country',
  closeList: 'Close the list',
}

interface PhoneFieldProps extends TypedFieldProps {
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  defaultCountry?: string
  countries?: readonly string[]
  countryNames?: Readonly<Record<string, string>>
  countryLabel?: string
  searchLabel?: string
  emptyLabel?: string
  closeLabel?: string
}

// The closing list first gives the focus back to the button.
const FOCUS_WAIT_MILLISECONDS = 120

export function PhoneField({
  label,
  value,
  defaultValue = '',
  onValueChange,
  defaultCountry = 'US',
  countries,
  countryNames,
  countryLabel,
  searchLabel,
  emptyLabel,
  closeLabel,
  placeholder,
  description,
  error,
  disabled = false,
  style,
  entrance,
}: PhoneFieldProps) {
  const words = useWords('phoneField', englishWords, {
    country: countryLabel,
    searchCountries: searchLabel,
    noCountryFound: emptyLabel,
    closeList: closeLabel,
  })
  const looks = useLooks(describeLooks)
  const design = useDesign()
  const noteId = useId()
  const numberAlign = useNumberAlign()
  const { caretPlace, placeCaret, letCaretGo } = useTypedCaret()

  const frameRef = useRef<ViewInstance>(null)
  const buttonRef = useRef<ViewInstance>(null)
  const inputRef = useRef<TextInputInstance>(null)
  const focusTimer = useRef<ReturnType<typeof setTimeout>>(undefined)

  const [storedValue, setStoredValue] = useState(defaultValue)
  const [chosenCode, setChosenCode] = useState(defaultCountry)
  const [unfinishedCode, setUnfinishedCode] = useState('')
  const [isFocused, setIsFocused] = useState(false)
  const [isListOpen, setIsListOpen] = useState(false)

  const phone = readPhoneValue(
    value ?? storedValue,
    findPhoneCountry(chosenCode),
  )
  const shownCountries = useMemo(
    function nameCountries() {
      return listShownCountries(countries, countryNames)
    },
    [countries, countryNames],
  )
  const namedCountry =
    shownCountries.find(function isPhoneCountry(country) {
      return country.code == phone.country.code
    }) ?? phone.country

  const shownText = pickShownText()

  useEffect(function forgetFocusTimer() {
    return function stopFocusTimer() {
      clearTimeout(focusTimer.current)
    }
  }, [])

  function pickShownText() {
    if (phone.digits == '' && unfinishedCode != '') {
      return unfinishedCode
    }

    return formatPhoneDigits(phone)
  }

  function changePhone(country: PhoneCountry, digits: string) {
    const nextValue = writePhoneValue({ country, digits })

    setChosenCode(country.code)

    if (nextValue == writePhoneValue(phone)) {
      return
    }

    setStoredValue(nextValue)
    onValueChange?.(nextValue)
  }

  function handleType(event: TextInputChangeEvent) {
    const typed = typePhone(
      {
        text: event.nativeEvent.text,
        caret: readTypedCaret(event),
        previousText: shownText,
      },
      phone.country,
    )

    setUnfinishedCode('')

    if (typed.text.startsWith('+')) {
      setUnfinishedCode(typed.text)
    }

    placeCaret(typed.caret)
    changePhone(typed.country, typed.digits)
  }

  function startTyping() {
    setIsFocused(true)
  }

  function finishTyping() {
    setIsFocused(false)
    setUnfinishedCode('')
  }

  function openList() {
    setIsListOpen(true)
  }

  function closeList() {
    setIsListOpen(false)
  }

  function chooseCountry(country: PhoneCountry) {
    closeList()
    setUnfinishedCode('')
    changePhone(findPhoneCountry(country.code), phone.digits)

    focusTimer.current = setTimeout(function typeNumber() {
      inputRef.current?.focus()
    }, FOCUS_WAIT_MILLISECONDS)
  }

  let arrowColor = design.mutedForeground

  if (isListOpen) {
    arrowColor = design.foreground
  }

  return (
    <TypedFieldFrame
      description={description}
      entrance={entrance}
      error={error}
      frameRef={frameRef}
      isDisabled={disabled}
      isFocused={isFocused}
      label={label}
      noteId={noteId}
      style={style}
    >
      <Pressable
        accessibilityLabel={`${words.country}: ${namedCountry.name}, +${namedCountry.dial}`}
        accessibilityRole="button"
        accessibilityState={{ disabled, expanded: isListOpen }}
        disabled={disabled}
        ref={buttonRef}
        style={looks.country}
        onPress={openList}
      >
        <CountryFlag country={namedCountry} />
        <Text style={looks.dial}>{`+${namedCountry.dial}`}</Text>
        <ChevronDownMark color={arrowColor} size={14} />
      </Pressable>

      <View style={looks.inputSlot}>
        <TextInput
          ref={inputRef}
          accessibilityLabel={label}
          accessibilityState={{ disabled }}
          autoComplete="tel"
          editable={disabled == false}
          keyboardType="phone-pad"
          placeholder={placeholder ?? pickPlaceholder(phone.country)}
          placeholderTextColor={design.mutedForeground}
          selection={caretPlace}
          style={looks.input}
          textAlign={numberAlign}
          textContentType="telephoneNumber"
          underlineColorAndroid={design.transparent}
          value={shownText}
          onBlur={finishTyping}
          onChange={handleType}
          onFocus={startTyping}
          onSelectionChange={letCaretGo}
          {...describeField({ description, error, noteId })}
        />
      </View>

      <PhoneCountryList
        buttonRef={buttonRef}
        chosenCountry={namedCountry}
        closeLabel={words.closeList}
        countries={shownCountries}
        emptyLabel={words.noCountryFound}
        frameRef={frameRef}
        isOpen={isListOpen}
        searchLabel={words.searchCountries}
        onChoose={chooseCountry}
        onClose={closeList}
      />
    </TypedFieldFrame>
  )
}

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    country: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: design.captionGap,
      paddingStart: design.fieldPaddingHorizontal,
      paddingEnd: design.captionGap,
    },
    dial: {
      color: design.foreground,
      fontSize: design.labelSize,
      fontVariant: ['tabular-nums'],
      writingDirection: 'ltr',
    },
    // The number itself always runs from left to right, so only what is around
    // it can tell the two sides of the field apart.
    inputSlot: {
      flex: 1,
      minWidth: 0,
      paddingEnd: design.fieldPaddingHorizontal - design.captionGap,
    },
    input: {
      flex: 1,
      minWidth: 0,
      margin: 0,
      paddingVertical: 0,
      paddingHorizontal: design.captionGap,
      color: design.foreground,
      fontSize: design.labelSize,
      fontVariant: ['tabular-nums'],
      outlineStyle: 'solid',
      outlineWidth: 0,
      writingDirection: 'ltr',
    },
  })

  return looks
}

function listShownCountries(
  codes: readonly string[] | undefined,
  names: Readonly<Record<string, string>> | undefined,
): readonly PhoneCountry[] {
  const allowedCountries = PHONE_COUNTRIES.filter(function isAllowed(country) {
    return codes == null || codes.includes(country.code)
  })

  if (names == null) {
    return allowedCountries
  }

  const namedCountries = allowedCountries.map(function nameCountry(country) {
    return { ...country, name: names[country.code] ?? country.name }
  })

  return namedCountries.toSorted(function compareNames(first, second) {
    return first.name.localeCompare(second.name)
  })
}

prepareLooks(describeLooks)
