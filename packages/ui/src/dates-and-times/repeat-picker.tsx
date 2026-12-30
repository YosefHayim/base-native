import { useState } from 'react'
import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native'
import { Switch } from '../choices/switch'
import type { Design } from '../design/design'
import {
  prepareStyles,
  useLanguage,
  useStyles,
  useVibration,
} from '../design/design-provider'
import type { SomeWords, WeekStart } from '../design/language'
import { useLocale } from '../design/locale'
import { Announcement } from '../device/announcement'
import { useOwnValue } from '../hooks/use-own-value'
import { useWords } from '../hooks/use-words'
import { CrossFade } from '../motion/cross-fade'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { Stepper } from '../navigation/stepper'
import { isSameDay } from '../shop/valid-days'
import { Text } from '../words-and-labels/text'
import { RepeatChoice } from './repeat-picker-choice'
import { RepeatEnds } from './repeat-picker-end'
import { RepeatLine } from './repeat-picker-line'
import { RepeatPeriods } from './repeat-picker-periods'
import {
  createRepeatRule,
  emptyMemory,
  hasRepeatProblem,
  listPlaces,
  listRepeatDays,
  type RepeatEnd,
  type RepeatPlace,
  type RepeatRule,
  type RepeatUnit,
  rememberChoices,
  skipsAnyTurn,
  toggleWeekday,
} from './repeat-picker-rules'
import { RepeatWeeks } from './repeat-picker-weeks'
import {
  englishRepeatPickerWords,
  type RepeatPickerWords,
  writeFirstDay,
  writePlace,
  writeRepeatSentence,
} from './repeat-picker-words'
import type { WeekDay } from './weekly-hours-rules'

export { readRepeatRule, writeRepeatRule } from './repeat-picker-rrule'
export type {
  RepeatEnd,
  RepeatPlace,
  RepeatRule,
  RepeatUnit,
} from './repeat-picker-rules'
export { hasRepeatProblem, listRepeatDays } from './repeat-picker-rules'

interface RepeatPickerProps {
  // The day of the event. It says what "the second Friday" and "day 31" are.
  startDate: Date
  // Null is an event that happens once.
  value?: RepeatRule | null
  defaultValue?: RepeatRule | null
  onValueChange?: (rule: RepeatRule | null) => void
  weekStartsOn?: WeekStart
  disabled?: boolean
  words?: SomeWords<RepeatPickerWords>
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

const REPEAT_UNITS: readonly RepeatUnit[] = ['day', 'week', 'month', 'year']

export function RepeatPicker({
  startDate,
  value,
  defaultValue = null,
  onValueChange,
  weekStartsOn: passedWeekStart,
  disabled = false,
  words: passedWords,
  style,
  entrance,
}: RepeatPickerProps) {
  const [rule, setRule] = useOwnValue<RepeatRule | null>(
    value,
    defaultValue,
    onValueChange,
  )
  // What it was before it was switched off, so it is there when it comes back.
  const [ruleBefore, setRuleBefore] = useState<RepeatRule | null>(null)
  const [news, setNews] = useState('')

  const styles = useStyles(createStyles)
  const language = useLanguage()
  const locale = useLocale()
  const words = useWords('repeatPicker', englishRepeatPickerWords, passedWords)
  const weekStartsOn = passedWeekStart ?? language.weekStartsOn

  function writeSentence(ruleToWrite: RepeatRule | null) {
    return writeRepeatSentence({ rule: ruleToWrite, startDate, locale, words })
  }

  function changeRule(nextRule: RepeatRule | null) {
    setNews(writeSentence(nextRule))
    setRule(nextRule)
  }

  function handleSwitch(repeats: boolean) {
    if (repeats == false) {
      setRuleBefore(rule)
      changeRule(null)
      return
    }

    const usualRule = createRepeatRule({
      unit: 'week',
      startDate,
      weekStartsOn,
      memory: emptyMemory,
    })

    changeRule(ruleBefore ?? usualRule)
  }

  return (
    <Entrance preset={entrance} style={[styles.picker, style]}>
      <View style={styles.top}>
        <View style={styles.titles}>
          <Text style={[styles.title, disabled && styles.disabled]}>
            {words.repeats}
          </Text>

          <Text style={[styles.sentence, disabled && styles.disabled]}>
            {writeSentence(rule)}
          </Text>
        </View>

        <Switch
          checked={rule != null}
          disabled={disabled}
          entrance="none"
          label={words.repeats}
          onCheckedChange={handleSwitch}
        />
      </View>

      <CrossFade name={String(rule != null)}>
        {rule != null && (
          <RepeatFields
            disabled={disabled}
            rule={rule}
            startDate={startDate}
            weekStartsOn={weekStartsOn}
            words={words}
            onRuleChange={changeRule}
          />
        )}
      </CrossFade>

      <Announcement words={news} />
    </Entrance>
  )
}

interface RepeatFieldsProps {
  rule: RepeatRule
  startDate: Date
  weekStartsOn: WeekStart
  words: RepeatPickerWords
  disabled: boolean
  onRuleChange: (rule: RepeatRule) => void
}

function RepeatFields({
  rule,
  startDate,
  weekStartsOn,
  words,
  disabled,
  onRuleChange,
}: RepeatFieldsProps) {
  const styles = useStyles(createStyles)
  const locale = useLocale()
  const vibrate = useVibration()
  const [memory, setMemory] = useState(function rememberFirstRule() {
    return rememberChoices(rule, emptyMemory)
  })
  const [keepsDay, setKeepsDay] = useState(false)

  const [firstDay] = listRepeatDays(rule, startDate, 1)
  const startsLater =
    firstDay != null && isSameDay(firstDay, startDate) == false
  const isTooEarly = hasRepeatProblem(rule, startDate)
  const isMonthly = rule.unit == 'month' || rule.unit == 'year'

  function changeRule(nextRule: RepeatRule) {
    setMemory(rememberChoices(nextRule, memory))
    setKeepsDay(false)
    onRuleChange(nextRule)
  }

  function handleIntervalChange(interval: number) {
    changeRule({ ...rule, interval })
  }

  function handleUnitChange(unit: RepeatUnit) {
    const { interval, ends } = rule
    const nextRule = createRepeatRule({ unit, startDate, weekStartsOn, memory })

    changeRule({ ...nextRule, interval, ends })
  }

  function handleEndsChange(ends: RepeatEnd) {
    changeRule({ ...rule, ends })
  }

  function handleDayPress(weekday: WeekDay) {
    if (rule.unit != 'week') {
      return
    }

    const weekdays = toggleWeekday(rule.weekdays, weekday)

    // A week without a day would never repeat.
    if (weekdays.length == 0) {
      setKeepsDay(true)
      return
    }

    vibrate('tick')
    changeRule({ ...rule, weekdays })
  }

  const unitChoices = REPEAT_UNITS.map(function toChoice(unit) {
    return { value: unit, label: words.unitName(unit, rule.interval) }
  })

  return (
    <View style={styles.fields}>
      <RepeatLine label={words.every}>
        <Stepper
          disabled={disabled}
          entrance="none"
          max={Math.max(MOST_INTERVAL, rule.interval)}
          min={1}
          value={rule.interval}
          words={{ amount: words.every }}
          onValueChange={handleIntervalChange}
        />

        <RepeatChoice
          choices={unitChoices}
          disabled={disabled}
          label={words.chooseUnit}
          value={rule.unit}
          onValueChange={handleUnitChange}
        />
      </RepeatLine>

      <CrossFade name={String(isMonthly)}>
        {isMonthly == false && (
          <RepeatWeeks
            disabled={disabled}
            label={words.on}
            rule={rule}
            startDate={startDate}
            weekStartsOn={weekStartsOn}
            onDayPress={handleDayPress}
          />
        )}

        {isMonthly && (
          <MonthFields
            disabled={disabled}
            rule={rule}
            startDate={startDate}
            words={words}
            onRuleChange={changeRule}
          />
        )}
      </CrossFade>

      {keepsDay && (
        <Text aria-live="polite" style={styles.note}>
          {words.keepsOneDay}
        </Text>
      )}

      {startsLater && (
        <Text style={styles.note}>
          {words.startsOn(writeFirstDay(firstDay, locale))}
        </Text>
      )}

      <RepeatEnds
        disabled={disabled}
        rule={rule}
        startDate={startDate}
        words={words}
        onEndsChange={handleEndsChange}
      />

      {isTooEarly && (
        <Text aria-live="polite" style={[styles.note, styles.problem]}>
          {words.endsTooEarly}
        </Text>
      )}
    </View>
  )
}

interface MonthFieldsProps {
  rule: RepeatRule & { unit: 'month' | 'year' }
  startDate: Date
  words: RepeatPickerWords
  disabled: boolean
  onRuleChange: (rule: RepeatRule) => void
}

// Which day of the month, and the months or years it falls in.
function MonthFields({
  rule,
  startDate,
  words,
  disabled,
  onRuleChange,
}: MonthFieldsProps) {
  const styles = useStyles(createStyles)
  const locale = useLocale()
  const { on, unit } = rule

  const placeChoices = listPlaces(startDate, on).map(function toChoice(place) {
    const label = writePlace(place, { unit, startDate, locale, words })

    return { value: place, label }
  })

  const skipsSome = skipsAnyTurn(rule, startDate)

  function handlePlaceChange(place: RepeatPlace) {
    onRuleChange({ ...rule, on: place })
  }

  return (
    <View style={styles.monthFields}>
      <RepeatLine label={words.on}>
        <RepeatChoice
          choices={placeChoices}
          disabled={disabled}
          label={words.choosePlace}
          value={on}
          onValueChange={handlePlaceChange}
        />
      </RepeatLine>

      <RepeatPeriods disabled={disabled} rule={rule} startDate={startDate} />

      {skipsSome && (
        <Text style={styles.note}>
          {unit == 'month' && words.skipsMonths}
          {unit == 'year' && words.skipsYears}
        </Text>
      )}
    </View>
  )
}

const MOST_INTERVAL = 99

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    picker: {
      width: '100%',
    },
    top: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: design.dialogGap,
    },
    titles: {
      flex: 1,
      gap: 2,
    },
    title: {
      color: design.foreground,
      fontSize: design.bodySize,
      fontWeight: '600',
    },
    sentence: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
      lineHeight: design.labelSize * 1.4,
    },
    fields: {
      gap: design.dialogGap,
      paddingTop: design.dialogGap,
    },
    monthFields: {
      gap: design.fieldPaddingHorizontal,
    },
    note: {
      color: design.mutedForeground,
      fontSize: design.labelSize - 1,
      lineHeight: design.labelSize * 1.4,
    },
    problem: {
      color: design.destructiveInk,
    },
    disabled: {
      opacity: design.disabledOpacity,
    },
  })

  return styles
}

prepareStyles(createStyles)
