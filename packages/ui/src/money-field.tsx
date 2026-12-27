import { useId, useMemo, useRef, useState } from 'react'
import {
  Platform,
  StyleSheet,
  type TextInputChangeEvent,
  type TextInputInstance,
  View,
} from 'react-native'
import { useLocale } from './locale'
import {
  type CurrencyLook,
  formatCents,
  readCents,
  readCurrencyLook,
} from './money-field-rules'
import {
  describeField,
  readTypedCaret,
  TypedFieldFrame,
  type TypedFieldProps,
  useNumberAlign,
  useTypedCaret,
} from './number-field-frame'
import { readNumberSigns, typeNumber } from './number-field-rules'
import { Text, TextInput } from './text'
import type { Theme } from './theme'
import { prepareLooks, useLooks, useTheme } from './theme-provider'

interface MoneyFieldProps extends TypedFieldProps {
  currency: string
  value?: number | null
  defaultValue?: number | null
  onValueChange?: (cents: number | null) => void
  allowNegative?: boolean
  locale?: string
}

interface CurrencySymbolProps {
  look: CurrencyLook
  place: CurrencyLook['place']
  isEmpty: boolean
  onPress: () => void
}

export function MoneyField({
  label,
  currency,
  value,
  defaultValue = null,
  onValueChange,
  allowNegative = false,
  locale: ownLocale,
  placeholder,
  description,
  error,
  disabled = false,
  style,
  entrance,
}: MoneyFieldProps) {
  const looks = useLooks(describeLooks)
  const locale = useLocale(ownLocale)
  const theme = useTheme()
  const noteId = useId()
  const numberAlign = useNumberAlign()
  const { caretPlace, placeCaret, letCaretGo } = useTypedCaret()
  const inputRef = useRef<TextInputInstance>(null)

  const [storedCents, setStoredCents] = useState(defaultValue)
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
  const cents = pickCents(value, storedCents)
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
        caret: readTypedCaret(event),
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

    setStoredCents(typedCents)
    onValueChange?.(typedCents)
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

  const isEmpty = shownText == ''

  return (
    <TypedFieldFrame
      description={description}
      entrance={entrance}
      error={error}
      isDisabled={disabled}
      isFocused={isFocused}
      label={label}
      noteId={noteId}
      style={style}
    >
      <CurrencySymbol
        isEmpty={isEmpty}
        look={currencyLook}
        place="before"
        onPress={focusInput}
      />
      <View
        style={[
          looks.inputSlot,
          currencyLook.place == 'before' && looks.inputAfterSymbol,
          currencyLook.place == 'after' && looks.inputBeforeSymbol,
        ]}
      >
        <TextInput
          ref={inputRef}
          accessibilityLabel={`${label}, ${currency}`}
          accessibilityState={{ disabled }}
          editable={disabled == false}
          keyboardType={pickKeyboard(allowNegative, decimals)}
          placeholder={placeholder ?? formatCents(0, signs, decimals)}
          placeholderTextColor={theme.mutedForeground}
          returnKeyType="done"
          selection={caretPlace}
          style={looks.input}
          textAlign={numberAlign}
          underlineColorAndroid={theme.transparent}
          value={shownText}
          onBlur={finishTyping}
          onChange={handleType}
          onFocus={startTyping}
          onSelectionChange={letCaretGo}
          {...describeField({ description, error, noteId })}
        />
      </View>
      <CurrencySymbol
        isEmpty={isEmpty}
        look={currencyLook}
        place="after"
        onPress={focusInput}
      />
    </TypedFieldFrame>
  )
}

function CurrencySymbol({
  look,
  place,
  isEmpty,
  onPress,
}: CurrencySymbolProps) {
  const looks = useLooks(describeLooks)

  if (look.place != place) {
    return null
  }

  return (
    <View
      style={[
        looks.symbolSlot,
        place == 'before' && looks.spaceBefore,
        place == 'after' && looks.spaceAfter,
      ]}
    >
      <Text
        aria-hidden
        style={[looks.symbol, isEmpty && looks.symbolQuiet]}
        onPress={onPress}
      >
        {look.symbol}
      </Text>
    </View>
  )
}

function describeLooks(theme: Theme) {
  const looks = StyleSheet.create({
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
    },
    // A browser gives the text itself its own direction, so only what is around
    // it can tell the two sides of the field apart.
    inputSlot: {
      flex: 1,
      minWidth: 0,
    },
    inputAfterSymbol: {
      paddingEnd: theme.fieldPaddingHorizontal - theme.captionGap,
    },
    inputBeforeSymbol: {
      paddingStart: theme.fieldPaddingHorizontal - theme.captionGap,
    },
    symbolSlot: {
      justifyContent: 'center',
    },
    spaceBefore: {
      paddingStart: theme.fieldPaddingHorizontal,
    },
    spaceAfter: {
      paddingEnd: theme.fieldPaddingHorizontal,
    },
    symbol: {
      color: theme.foreground,
      fontSize: theme.labelSize,
    },
    symbolQuiet: {
      color: theme.mutedForeground,
    },
  })

  return looks
}

function pickCents(
  value: number | null | undefined,
  storedCents: number | null,
): number | null {
  if (value === undefined) {
    return storedCents
  }

  return value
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

prepareLooks(describeLooks)
