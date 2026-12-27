import { useEffect, useId, useMemo, useRef, useState } from 'react'
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  type TextInputChangeEvent,
  type TextInputInstance,
  View,
  type ViewInstance,
} from 'react-native'

import { ChevronDownMark } from './marks'
import {
  describeField,
  readTypedCaret,
  TypedFieldFrame,
  type TypedFieldProps,
  useNumberAlign,
  useTypedCaret,
} from './number-field-frame'
import { PHONE_COUNTRIES, type PhoneCountry } from './phone-field-countries'
import {
  CountryFlag,
  PhoneCountryList,
  type WindowFrame,
} from './phone-field-country-list'
import {
  findPhoneCountry,
  formatPhoneDigits,
  pickPlaceholder,
  readPhoneValue,
  typePhone,
  writePhoneValue,
} from './phone-field-rules'
import type { Theme } from './theme'
import { prepareLooks, useLooks, useTheme } from './theme-provider'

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
  countryLabel = 'Country',
  searchLabel = 'Search countries',
  emptyLabel = 'No country found',
  closeLabel = 'Close the list',
  placeholder,
  description,
  error,
  disabled = false,
  style,
  entrance = 'rise',
}: PhoneFieldProps) {
  const looks = useLooks(describeLooks)
  const theme = useTheme()
  const noteId = useId()
  const numberAlign = useNumberAlign()
  const { caretPlace, placeCaret, letCaretGo } = useTypedCaret()

  const frameRef = useRef<ViewInstance>(null)
  const inputRef = useRef<TextInputInstance>(null)
  const focusTimer = useRef<ReturnType<typeof setTimeout>>(undefined)

  const [storedValue, setStoredValue] = useState(defaultValue)
  const [chosenCode, setChosenCode] = useState(defaultCountry)
  const [unfinishedCode, setUnfinishedCode] = useState('')
  const [isFocused, setIsFocused] = useState(false)
  const [listFrame, setListFrame] = useState<WindowFrame | null>(null)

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
    frameRef.current?.measureInWindow(
      function rememberFrame(left, top, width, height) {
        setListFrame({ left, top, width, height })
      },
    )
  }

  function closeList() {
    setListFrame(null)
  }

  function chooseCountry(country: PhoneCountry) {
    closeList()
    setUnfinishedCode('')
    changePhone(findPhoneCountry(country.code), phone.digits)

    focusTimer.current = setTimeout(function typeNumber() {
      inputRef.current?.focus()
    }, FOCUS_WAIT_MILLISECONDS)
  }

  return (
    <TypedFieldFrame
      description={description}
      entrance={entrance}
      error={error}
      frameRef={frameRef}
      isDisabled={disabled}
      isFocused={isFocused || listFrame != null}
      label={label}
      noteId={noteId}
      style={style}
    >
      <Pressable
        accessibilityLabel={`${countryLabel}: ${namedCountry.name}, +${namedCountry.dial}`}
        accessibilityRole="button"
        accessibilityState={{ disabled, expanded: listFrame != null }}
        disabled={disabled}
        style={looks.country}
        onPress={openList}
      >
        <CountryFlag country={namedCountry} />
        <Text style={looks.dial}>{`+${namedCountry.dial}`}</Text>
        <ChevronDownMark color={theme.mutedForeground} size={14} />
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
          placeholderTextColor={theme.mutedForeground}
          selection={caretPlace}
          style={looks.input}
          textAlign={numberAlign}
          textContentType="telephoneNumber"
          underlineColorAndroid={theme.transparent}
          value={shownText}
          onBlur={finishTyping}
          onChange={handleType}
          onFocus={startTyping}
          onSelectionChange={letCaretGo}
          {...describeField({ description, error, noteId })}
        />
      </View>

      {listFrame != null && (
        <PhoneCountryList
          chosenCountry={namedCountry}
          closeLabel={closeLabel}
          countries={shownCountries}
          emptyLabel={emptyLabel}
          fieldFrame={listFrame}
          searchLabel={searchLabel}
          onChoose={chooseCountry}
          onClose={closeList}
        />
      )}
    </TypedFieldFrame>
  )
}

function describeLooks(theme: Theme) {
  const looks = StyleSheet.create({
    country: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.captionGap,
      paddingStart: theme.fieldPaddingHorizontal,
      paddingEnd: theme.captionGap,
    },
    dial: {
      color: theme.foreground,
      fontSize: theme.labelSize,
      fontVariant: ['tabular-nums'],
      writingDirection: 'ltr',
    },
    // The number itself always runs from left to right, so only what is around
    // it can tell the two sides of the field apart.
    inputSlot: {
      flex: 1,
      minWidth: 0,
      paddingEnd: theme.fieldPaddingHorizontal - theme.captionGap,
    },
    input: {
      flex: 1,
      minWidth: 0,
      margin: 0,
      paddingVertical: 0,
      paddingHorizontal: theme.captionGap,
      color: theme.foreground,
      fontSize: theme.labelSize,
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
