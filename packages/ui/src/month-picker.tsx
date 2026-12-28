import { type ReactNode, useRef, useState } from 'react'
import {
  Pressable,
  type StyleProp,
  StyleSheet,
  type ViewInstance,
  type ViewStyle,
} from 'react-native'
import type { CalendarSpan } from './calendar-days'
import type { Design } from './design'
import { prepareLooks, useLooks } from './design-provider'
import { Entrance, type EntrancePreset } from './entrance'
import { FloatingPanel } from './floating-panel'
import { Icon } from './icon'
import type { SomeWords } from './language'
import { useLocale } from './locale'
import { MonthPickerPages } from './month-picker-pages'
import { pickNextSpan, readFirstDay } from './month-picker-rules'
import {
  englishMonthPickerWords,
  type MonthPickerMode,
  type MonthPickerWords,
  writeChosenMonths,
} from './month-picker-words'
import { Text } from './text'
import { useWords } from './use-words'

export type { CalendarSpan } from './calendar-days'
export type { MonthPickerMode } from './month-picker-words'

interface MonthPickerBaseProps {
  layout?: 'inline' | 'field'
  // Above the field.
  label?: string
  placeholder?: string
  disabled?: boolean
  invalid?: boolean
  // The year that is open at first, when nothing is chosen.
  defaultMonth?: Date
  minDate?: Date
  maxDate?: Date
  labels?: SomeWords<MonthPickerWords>
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface OneMonthProps extends MonthPickerBaseProps {
  mode?: 'month' | 'year'
  value?: Date | null
  defaultValue?: Date | null
  onValueChange?: (month: Date) => void
  mostMonths?: undefined
}

interface MonthSpanProps extends MonthPickerBaseProps {
  mode: 'range'
  value?: CalendarSpan | null
  defaultValue?: CalendarSpan | null
  onValueChange?: (span: CalendarSpan) => void
  // The longest span.
  mostMonths?: number
}

type MonthPickerProps = OneMonthProps | MonthSpanProps

interface MonthFieldProps extends MonthPickerBaseProps {
  mode: MonthPickerMode
  shownWords: string
  words: MonthPickerWords
  isOpen: boolean
  onOpenChange: (isOpen: boolean) => void
  children: ReactNode
}

export function MonthPicker(props: MonthPickerProps) {
  const { layout = 'inline', minDate, maxDate, style } = props
  const looks = useLooks(describeLooks)
  const locale = useLocale()
  const words = useWords('monthPicker', englishMonthPickerWords, props.labels)
  const mode = props.mode ?? 'month'
  const { chosenDate, span, choose } = useChosenMonths(props)
  const [isOpen, setIsOpen] = useState(false)

  function chooseAndClose(date: Date) {
    const isSpanDone = choose(date)

    if (isSpanDone) {
      setIsOpen(false)
    }
  }

  const pages = (
    <MonthPickerPages
      chosenDate={chosenDate}
      defaultMonth={props.defaultMonth}
      limits={{ minDate, maxDate }}
      mode={mode}
      mostMonths={props.mostMonths}
      span={span}
      words={words}
      onChoose={chooseAndClose}
    />
  )

  if (layout == 'inline') {
    return (
      <Entrance preset={props.entrance} style={[looks.inline, style]}>
        {pages}
      </Entrance>
    )
  }

  const shownWords = writeChosenMonths({
    mode,
    from: chosenDate ?? span?.from ?? null,
    to: span?.to ?? null,
    locale,
  })

  return (
    <MonthField
      {...props}
      isOpen={isOpen}
      mode={mode}
      shownWords={shownWords}
      words={words}
      onOpenChange={setIsOpen}
    >
      {pages}
    </MonthField>
  )
}

// Holds what is chosen, unless the app does. `choose` answers whether the
// choice is complete, which a span is only with its second month.
function useChosenMonths(props: MonthPickerProps) {
  const [storedDate, setStoredDate] = useState(function readFirstDate() {
    if (props.mode == 'range') {
      return null
    }

    return props.defaultValue ?? null
  })
  const [storedSpan, setStoredSpan] = useState(function readFirstSpan() {
    if (props.mode == 'range') {
      return props.defaultValue ?? null
    }

    return null
  })

  if (props.mode == 'range') {
    let span = storedSpan

    if (props.value !== undefined) {
      span = props.value
    }

    return {
      chosenDate: null,
      span: span ?? { from: null, to: null },
      choose: function chooseEdge(month: Date) {
        const nextSpan = pickNextSpan(span, month)

        setStoredSpan(nextSpan)
        props.onValueChange?.(nextSpan)

        return nextSpan.to != null
      },
    }
  }

  let chosenDate = storedDate

  if (props.value !== undefined) {
    chosenDate = props.value
  }

  return {
    chosenDate,
    span: null,
    choose: function chooseOne(date: Date) {
      let firstDay = readFirstDay(date)

      if (props.mode == 'year') {
        firstDay = new Date(date.getFullYear(), 0, 1)
      }

      setStoredDate(firstDay)
      props.onValueChange?.(firstDay)

      return true
    },
  }
}

function MonthField({
  mode,
  label,
  placeholder,
  disabled = false,
  invalid = false,
  shownWords,
  words,
  isOpen,
  onOpenChange,
  style,
  entrance,
  children,
}: MonthFieldProps) {
  const looks = useLooks(describeLooks)
  const field = useRef<ViewInstance>(null)
  const hint = placeholder ?? pickHint(mode, words)
  const isEmpty = shownWords == ''
  const spokenWords = shownWords || hint

  function toggle() {
    onOpenChange(isOpen == false)
  }

  function close() {
    onOpenChange(false)
  }

  return (
    <Entrance preset={entrance} style={[looks.column, style]}>
      {label != null && <Text style={looks.label}>{label}</Text>}

      <Pressable
        accessibilityLabel={[label, spokenWords].filter(Boolean).join(', ')}
        accessibilityRole="button"
        accessibilityState={{ disabled, expanded: isOpen }}
        disabled={disabled}
        hitSlop={FIELD_TOUCH_MARGIN}
        onPress={toggle}
        ref={field}
        style={[
          looks.field,
          isOpen && looks.openField,
          invalid && looks.invalidField,
          disabled && looks.disabledField,
        ]}
      >
        <Text
          numberOfLines={1}
          style={[looks.fieldWords, isEmpty && looks.placeholder]}
        >
          {spokenWords}
        </Text>
        <Icon color="mutedForeground" height={16} name="calendar" width={16} />
      </Pressable>

      <FloatingPanel
        anchorRef={field}
        isOpen={isOpen}
        keys="dialog"
        label={label ?? hint}
        leastWidth={PANEL_WIDTH}
        mostWidth={PANEL_WIDTH}
        onClose={close}
        style={looks.panel}
      >
        {children}
      </FloatingPanel>
    </Entrance>
  )
}

const PANEL_WIDTH = 300
const FIELD_TOUCH_MARGIN = 4

function pickHint(mode: MonthPickerMode, words: MonthPickerWords): string {
  switch (mode) {
    case 'month':
      return words.chooseMonth

    case 'range':
      return words.chooseMonths

    case 'year':
      return words.chooseYear
  }
}

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    inline: {
      width: 300,
      maxWidth: '100%',
    },
    column: {
      alignSelf: 'stretch',
      gap: design.captionGap,
    },
    label: {
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '500',
    },
    field: {
      height: design.controlHeight,
      flexDirection: 'row',
      alignItems: 'center',
      gap: design.actionGap,
      paddingHorizontal: design.fieldPaddingHorizontal,
      borderWidth: 1,
      borderColor: design.input,
      borderRadius: design.radiusMedium,
      backgroundColor: design.background,
    },
    openField: {
      borderColor: design.ring,
      boxShadow: [
        {
          offsetX: 0,
          offsetY: 0,
          blurRadius: 0,
          spreadDistance: design.focusRingWidth,
          color: design.focusRing,
        },
      ],
    },
    invalidField: {
      borderColor: design.destructive,
    },
    disabledField: {
      opacity: design.disabledOpacity,
    },
    fieldWords: {
      flex: 1,
      color: design.foreground,
      fontSize: design.labelSize,
    },
    placeholder: {
      color: design.mutedForeground,
    },
    panel: {
      padding: design.buttonPaddingSmall,
    },
  })

  return looks
}

prepareLooks(describeLooks)
