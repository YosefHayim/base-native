// How a phone field works. How it looks is in phone-field.tsx.
import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from 'react'
import {
  Pressable,
  type StyleProp,
  type TextInputChangeEvent,
  type TextInputInstance,
  type TextStyle,
  View,
  type ViewInstance,
  type ViewStyle,
} from 'react-native'

import { useDesign } from '../design/design-provider'
import type { SomeWords } from '../design/language'
import { useOwnValue } from '../hooks/use-own-value'
import { useWords } from '../hooks/use-words'
import { ChevronDownIcon } from '../icons/single/chevron-down-glyph'
import { Text, TextInput } from '../words-and-labels/text'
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
import {
  englishPhoneFieldWords,
  type PhoneFieldWords,
} from './phone-field-words'

export interface PhoneFieldProps extends TypedFieldProps {
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  defaultCountry?: string
  countries?: readonly string[]
  countryNames?: Readonly<Record<string, string>>
  words?: SomeWords<PhoneFieldWords>
}

interface PhoneBoxProps {
  settings: PhoneFieldProps
  children: ReactNode
}

interface PhoneCountryButtonProps {
  style: StyleProp<ViewStyle>
  dialStyle: StyleProp<TextStyle>
  arrowColor: string
  openArrowColor: string
}

interface PhoneInputProps {
  slotStyle: StyleProp<ViewStyle>
  style: StyleProp<TextStyle>
}

type PhoneState = ReturnType<typeof usePhoneState>

// The closing list first gives the focus back to the button.
const FOCUS_WAIT_MILLISECONDS = 120

const SharedPhone = createContext<PhoneState | null>(null)

export function PhoneBox({ settings, children }: PhoneBoxProps) {
  const phoneField = usePhoneState(settings)

  return (
    <TypedFieldFrame
      description={settings.description}
      entrance={settings.entrance}
      error={settings.error}
      frameRef={phoneField.frameRef}
      isDisabled={phoneField.disabled}
      isFocused={phoneField.isFocused}
      label={settings.label}
      noteId={phoneField.noteId}
      style={settings.style}
    >
      <SharedPhone value={phoneField}>{children}</SharedPhone>
    </TypedFieldFrame>
  )
}

export function PhoneCountryButton({
  style,
  dialStyle,
  arrowColor,
  openArrowColor,
}: PhoneCountryButtonProps) {
  const { buttonRef, ...phoneField } = usePhone()
  const { words, namedCountry, disabled, isListOpen } = phoneField
  let shownArrowColor = arrowColor

  if (isListOpen) {
    shownArrowColor = openArrowColor
  }

  return (
    <Pressable
      accessibilityLabel={`${words.country}: ${namedCountry.name}, +${namedCountry.dial}`}
      accessibilityRole="button"
      aria-disabled={disabled}
      aria-expanded={isListOpen}
      disabled={disabled}
      ref={buttonRef}
      style={style}
      onPress={phoneField.openList}
    >
      <CountryFlag country={namedCountry} />
      <Text style={dialStyle}>{`+${namedCountry.dial}`}</Text>
      <ChevronDownIcon color={shownArrowColor} width={14} />
    </Pressable>
  )
}

export function PhoneInput({ slotStyle, style }: PhoneInputProps) {
  const { inputRef, ...phoneField } = usePhone()
  const { settings, disabled } = phoneField
  const design = useDesign()
  const numberAlign = useNumberAlign()

  return (
    <View style={slotStyle}>
      <TextInput
        ref={inputRef}
        accessibilityLabel={settings.label}
        aria-disabled={disabled}
        autoComplete="tel"
        editable={disabled == false}
        keyboardType="phone-pad"
        placeholder={
          settings.placeholder ?? pickPlaceholder(phoneField.country)
        }
        placeholderTextColor={design.mutedForeground}
        selection={phoneField.caretPlace}
        style={style}
        textAlign={numberAlign}
        textContentType="telephoneNumber"
        underlineColorAndroid={design.transparent}
        value={phoneField.shownText}
        onBlur={phoneField.finishTyping}
        onChange={phoneField.handleType}
        onFocus={phoneField.startTyping}
        onSelectionChange={phoneField.letCaretGo}
        {...describeField({
          description: settings.description,
          error: settings.error,
          noteId: phoneField.noteId,
        })}
      />
    </View>
  )
}

// The list of countries that opens from the button.
export function PhoneCountries() {
  const { buttonRef, frameRef, ...phoneField } = usePhone()
  const { words } = phoneField

  return (
    <PhoneCountryList
      buttonRef={buttonRef}
      chosenCountry={phoneField.namedCountry}
      closeLabel={words.closeList}
      countries={phoneField.shownCountries}
      emptyLabel={words.noCountryFound}
      frameRef={frameRef}
      isOpen={phoneField.isListOpen}
      searchLabel={words.searchCountries}
      onChoose={phoneField.chooseCountry}
      onClose={phoneField.closeList}
    />
  )
}

function usePhone(): PhoneState {
  const phoneField = useContext(SharedPhone)

  if (phoneField == null) {
    throw new Error('Phone field parts must sit inside PhoneBox')
  }

  return phoneField
}

function usePhoneState(settings: PhoneFieldProps) {
  const {
    value,
    defaultValue = '',
    onValueChange,
    defaultCountry = 'US',
    countries,
    countryNames,
    disabled = false,
  } = settings
  const words = useWords('phoneField', englishPhoneFieldWords, settings.words)
  const noteId = useId()
  const { caretPlace, placeCaret, letCaretGo } = useTypedCaret()

  const frameRef = useRef<ViewInstance>(null)
  const buttonRef = useRef<ViewInstance>(null)
  const inputRef = useRef<TextInputInstance>(null)
  const focusTimer = useRef<ReturnType<typeof setTimeout>>(undefined)

  const [currentValue, changeValue] = useOwnValue(
    value,
    defaultValue,
    onValueChange,
  )
  const [chosenCode, setChosenCode] = useState(defaultCountry)
  const [unfinishedCode, setUnfinishedCode] = useState('')
  const [isFocused, setIsFocused] = useState(false)
  const [isListOpen, setIsListOpen] = useState(false)

  const phone = readPhoneValue(currentValue, findPhoneCountry(chosenCode))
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

    changeValue(nextValue)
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

  return {
    settings,
    words,
    disabled,
    noteId,
    frameRef,
    buttonRef,
    inputRef,
    country: phone.country,
    namedCountry,
    shownCountries,
    shownText,
    isFocused,
    isListOpen,
    caretPlace,
    letCaretGo,
    handleType,
    startTyping,
    finishTyping,
    openList,
    closeList,
    chooseCountry,
  }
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

  return [...namedCountries].sort(function compareNames(first, second) {
    return first.name.localeCompare(second.name)
  })
}
