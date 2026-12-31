// How a money field works. How it looks is in money-field.tsx.
import {
  createContext,
  type ReactNode,
  useContext,
  useId,
  useMemo,
  useRef,
  useState,
} from 'react'
import {
  Platform,
  type StyleProp,
  type TextInputChangeEvent,
  type TextInputInstance,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'

import { useDesign } from '../../design/design-provider'
import { useLocale } from '../../design/locale'
import { useOwnValue } from '../../hooks/use-own-value'
import { Text, TextInput } from '../../words-and-labels/text/text'
import {
  describeField,
  readTypedCaret,
  TypedFieldFrame,
  type TypedFieldProps,
  useNumberAlign,
  useTypedCaret,
} from '../number-field/frame'
import { readNumberSigns, typeNumber } from '../number-field/rules'
import { formatCents, readCents, readCurrencyLook } from './rules'

export interface MoneyFieldProps extends TypedFieldProps {
  currency: string
  value?: number | null
  defaultValue?: number | null
  onValueChange?: (cents: number | null) => void
  allowNegative?: boolean
  locale?: string
}

interface MoneyBoxProps {
  settings: MoneyFieldProps
  children: ReactNode
}

interface MoneyInputProps {
  slotStyle: StyleProp<ViewStyle>
  // Where the symbol stands before or after, the field keeps room on that side.
  afterSymbolStyle: StyleProp<ViewStyle>
  beforeSymbolStyle: StyleProp<ViewStyle>
  style: StyleProp<TextStyle>
}

interface MoneySymbolProps {
  place: 'before' | 'after'
  slotStyle: StyleProp<ViewStyle>
  style: StyleProp<TextStyle>
  emptyStyle: StyleProp<TextStyle>
}

type MoneyState = ReturnType<typeof useMoneyState>

const SharedMoney = createContext<MoneyState | null>(null)

export function MoneyBox({ settings, children }: MoneyBoxProps) {
  const money = useMoneyState(settings)

  return (
    <TypedFieldFrame
      description={settings.description}
      entrance={settings.entrance}
      error={settings.error}
      isDisabled={money.disabled}
      isFocused={money.isFocused}
      label={settings.label}
      noteId={money.noteId}
      style={settings.style}
    >
      <SharedMoney value={money}>{children}</SharedMoney>
    </TypedFieldFrame>
  )
}

export function MoneyInput({
  slotStyle,
  afterSymbolStyle,
  beforeSymbolStyle,
  style,
}: MoneyInputProps) {
  const { inputRef, ...money } = useMoney()
  const { settings, signs, decimals } = money
  const design = useDesign()
  const numberAlign = useNumberAlign()
  const { place } = money.currencyLook
  const allowNegative = settings.allowNegative == true

  return (
    <View
      style={[
        slotStyle,
        place == 'before' && afterSymbolStyle,
        place == 'after' && beforeSymbolStyle,
      ]}
    >
      <TextInput
        ref={inputRef}
        accessibilityLabel={`${settings.label}, ${settings.currency}`}
        aria-disabled={money.disabled}
        editable={money.disabled == false}
        keyboardType={pickKeyboard(allowNegative, decimals)}
        placeholder={settings.placeholder ?? formatCents(0, signs, decimals)}
        placeholderTextColor={design.mutedForeground}
        returnKeyType="done"
        selection={money.caretPlace}
        style={style}
        textAlign={numberAlign}
        underlineColorAndroid={design.transparent}
        value={money.shownText}
        onBlur={money.finishTyping}
        onChange={money.handleType}
        onFocus={money.startTyping}
        onSelectionChange={money.letCaretGo}
        {...describeField({
          description: settings.description,
          error: settings.error,
          noteId: money.noteId,
        })}
      />
    </View>
  )
}

// Shows only on the side where this currency has its symbol.
export function MoneySymbol({
  place,
  slotStyle,
  style,
  emptyStyle,
}: MoneySymbolProps) {
  const money = useMoney()
  const isEmpty = money.shownText == ''

  if (money.currencyLook.place != place) {
    return null
  }

  return (
    <View style={slotStyle}>
      <Text
        aria-hidden
        style={[style, isEmpty && emptyStyle]}
        onPress={money.focusInput}
      >
        {money.currencyLook.symbol}
      </Text>
    </View>
  )
}

function useMoney(): MoneyState {
  const money = useContext(SharedMoney)

  if (money == null) {
    throw new Error('Money field parts must sit inside MoneyBox')
  }

  return money
}

function useMoneyState(settings: MoneyFieldProps) {
  const {
    currency,
    value,
    defaultValue = null,
    onValueChange,
    allowNegative = false,
    disabled = false,
  } = settings
  const locale = useLocale(settings.locale)
  const noteId = useId()
  const { caretPlace, placeCaret, letCaretGo } = useTypedCaret()
  const inputRef = useRef<TextInputInstance>(null)

  const [cents, changeCents] = useOwnValue(value, defaultValue, onValueChange)
  const [draft, setDraft] = useState<string | null>(null)
  const [isFocused, setIsFocused] = useState(false)

  const { signs, currencyLook } = useMemo(
    function readMoneyLook() {
      return {
        signs: readNumberSigns(locale),
        currencyLook: readCurrencyLook(currency, locale),
      }
    },
    [currency, locale],
  )

  const { decimals } = currencyLook
  const shownText = pickShownText()

  // What was typed stays as it is: 12.5 only becomes 12.50 at the end.
  function pickShownText() {
    if (draft != null && readCents(draft, signs, decimals) == cents) {
      return draft
    }

    return formatCents(cents, signs, decimals)
  }

  function handleType(event: TextInputChangeEvent) {
    const typed = typeNumber(
      {
        text: event.nativeEvent.text,
        caret: readTypedCaret(event, shownText),
        previousText: shownText,
      },
      {
        signs,
        decimals,
        allowsNegative: allowNegative,
        deviceDecimal: readNumberSigns(undefined).decimal,
      },
    )
    const typedCents = readCents(typed.text, signs, decimals)

    setDraft(typed.text)
    placeCaret(typed.caret)

    if (typedCents == cents) {
      return
    }

    changeCents(typedCents)
  }

  function startTyping() {
    setIsFocused(true)
  }

  function finishTyping() {
    setIsFocused(false)
    setDraft(null)
  }

  function focusInput() {
    if (disabled == false) {
      inputRef.current?.focus()
    }
  }

  return {
    settings,
    disabled,
    noteId,
    signs,
    currencyLook,
    decimals,
    shownText,
    isFocused,
    inputRef,
    caretPlace,
    letCaretGo,
    handleType,
    startTyping,
    finishTyping,
    focusInput,
  }
}

function pickKeyboard(allowNegative: boolean, decimals: number) {
  // Only this keyboard of the iPhone has a minus.
  if (allowNegative && Platform.OS == 'ios') {
    return 'numbers-and-punctuation'
  }

  if (allowNegative) {
    return 'numeric'
  }

  if (decimals == 0) {
    return 'number-pad'
  }

  return 'decimal-pad'
}
