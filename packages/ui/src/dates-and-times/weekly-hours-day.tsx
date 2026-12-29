import { Pressable, StyleSheet, View } from 'react-native'
import { Button } from '../buttons/button'
import { Switch } from '../choices/switch'
import type { Design } from '../design/design'
import { prepareLooks, useDesign, useLooks } from '../design/design-provider'
import { Icon } from '../icons/icon'
import { ChevronDownMark, ChevronUpMark } from '../icons/marks'
import { Text } from '../words-and-labels/text'
import type { TimeFormat } from './time-picker-words'
import { WeeklyHoursCopy } from './weekly-hours-copy'
import { WeeklyHoursFields } from './weekly-hours-fields'
import { WeeklyHoursRibbon } from './weekly-hours-ribbon'
import {
  closesOnNextDay,
  findNextDay,
  type HoursProblem,
  listHoursProblems,
  type OpenHours,
  readDayHours,
  sortHours,
  suggestMoreHours,
  type WeekDay,
  type WeekHours,
} from './weekly-hours-rules'
import {
  type WeeklyHoursWords,
  writeDayName,
  writeHours,
} from './weekly-hours-words'

interface WeeklyHoursDayProps {
  day: WeekDay
  weekHours: WeekHours
  otherDays: readonly WeekDay[]
  // Its times are shown to be changed. One day at a time is.
  isExpanded: boolean
  onExpandedChange: (isExpanded: boolean) => void
  onOpenChange: (isOpen: boolean) => void
  onHoursChange: (dayHours: readonly OpenHours[]) => void
  onCopy: (days: readonly WeekDay[]) => void
  format: TimeFormat
  minuteStep: number
  disabled: boolean
  words: WeeklyHoursWords
}

interface NoteOfHours {
  hours: OpenHours
  problem: HoursProblem | null
  nextDayName: string
  words: WeeklyHoursWords
}

export function WeeklyHoursDay({
  day,
  weekHours,
  otherDays,
  isExpanded,
  onExpandedChange,
  onOpenChange,
  onHoursChange,
  onCopy,
  format,
  minuteStep,
  disabled,
  words,
}: WeeklyHoursDayProps) {
  const looks = useLooks(describeLooks)
  const design = useDesign()

  const dayHours = readDayHours(weekHours, day)
  const problems = listHoursProblems(weekHours, day)
  const moreHours = suggestMoreHours(dayHours)
  const isOpen = dayHours.length > 0
  const showsFields = isOpen && isExpanded

  const dayName = writeDayName(day, format.locale)
  const nextDayName = writeDayName(findNextDay(day), format.locale)
  const hoursWords = sortHours(dayHours).map(function write(hours) {
    return writeHours(hours, format, words)
  })

  const firstProblem = problems.find(function isProblem(problem) {
    return problem != null
  })
  const hasHiddenProblem = firstProblem != null && showsFields == false

  function handleTitlePress() {
    onExpandedChange(isExpanded == false)
  }

  function handleAddPress() {
    if (moreHours != null) {
      onHoursChange([...dayHours, moreHours])
    }
  }

  return (
    <View style={looks.day}>
      <View style={looks.top}>
        <View style={looks.switch}>
          <Switch
            checked={isOpen}
            disabled={disabled}
            entrance="none"
            label={dayName}
            onCheckedChange={onOpenChange}
          />
        </View>

        <Pressable
          accessibilityLabel={`${dayName}, ${hoursWords.join(', ')}`}
          accessibilityRole="button"
          accessibilityState={{ disabled, expanded: showsFields }}
          aria-expanded={showsFields}
          aria-hidden={isOpen == false}
          disabled={disabled || isOpen == false}
          style={looks.title}
          onPress={handleTitlePress}
        >
          <Text
            numberOfLines={1}
            style={[looks.dayName, disabled && looks.disabled]}
          >
            {dayName}
          </Text>

          <View style={[looks.hours, disabled && looks.disabled]}>
            {isOpen == false && (
              <Text style={looks.closed}>{words.closed}</Text>
            )}

            {[...hoursWords.entries()].map(function showHours([
              place,
              oneOpening,
            ]) {
              return (
                // Two openings may say the same until the owner changes one.
                <Text key={`${place}-${oneOpening}`} style={looks.hoursWords}>
                  {oneOpening}
                </Text>
              )
            })}
          </View>

          <View style={looks.chevron}>
            {isOpen && isExpanded == false && (
              <ChevronDownMark color={design.mutedForeground} />
            )}
            {showsFields && <ChevronUpMark color={design.mutedForeground} />}
          </View>
        </Pressable>
      </View>

      <View style={disabled && looks.disabled}>
        <WeeklyHoursRibbon day={day} weekHours={weekHours} />
      </View>

      {hasHiddenProblem && (
        <Text style={looks.problem}>
          {writeProblem(firstProblem, nextDayName, words)}
        </Text>
      )}

      {showsFields && (
        <View style={looks.fields}>
          {[...dayHours.entries()].map(function showFields([place, hours]) {
            const problem = problems[place] ?? null
            const names = {
              opens: words.opens(dayName, place + 1),
              closes: words.closes(dayName, place + 1),
              remove: words.removeHours(
                dayName,
                writeHours(hours, format, words),
              ),
            }

            function handleHoursChange(nextHours: OpenHours) {
              onHoursChange(dayHours.with(place, nextHours))
            }

            function handleRemove() {
              onHoursChange(dayHours.toSpliced(place, 1))
            }

            return (
              <WeeklyHoursFields
                key={place}
                format={format}
                hours={hours}
                minuteStep={minuteStep}
                names={names}
                note={writeNote({ hours, problem, nextDayName, words })}
                problem={problem}
                onHoursChange={handleHoursChange}
                onRemove={handleRemove}
              />
            )
          })}

          <View style={looks.actions}>
            <Button
              disabled={moreHours == null}
              entrance="none"
              icon={<Icon height={16} name="plus" width={16} />}
              label={words.addHours}
              size="sm"
              variant="ghost"
              onPress={handleAddPress}
            />

            <WeeklyHoursCopy
              dayName={dayName}
              locale={format.locale}
              otherDays={otherDays}
              words={words}
              onCopy={onCopy}
            />
          </View>
        </View>
      )}
    </View>
  )
}

function writeNote({
  hours,
  problem,
  nextDayName,
  words,
}: NoteOfHours): string {
  if (problem != null) {
    return writeProblem(problem, nextDayName, words)
  }

  if (closesOnNextDay(hours)) {
    return words.closesNextDay(nextDayName)
  }

  return ''
}

function writeProblem(
  problem: HoursProblem,
  nextDayName: string,
  words: WeeklyHoursWords,
): string {
  switch (problem) {
    case 'same-time':
      return words.sameTime

    case 'overlap':
      return words.overlap

    case 'runs-into-next-day':
      return words.runsIntoNextDay(nextDayName)
  }
}

const ROW_HEIGHT = 44
const CHEVRON_WIDTH = 16

function describeLooks(design: Design) {
  const hoursLineHeight = design.labelSize * 1.5

  const looks = StyleSheet.create({
    day: {
      paddingVertical: design.captionGap,
    },
    top: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: design.fieldPaddingHorizontal,
    },
    switch: {
      height: ROW_HEIGHT,
      justifyContent: 'center',
    },
    title: {
      flexGrow: 1,
      flexShrink: 1,
      minHeight: ROW_HEIGHT,
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: design.actionGap,
      borderRadius: design.radiusMedium,
    },
    dayName: {
      flexGrow: 1,
      flexShrink: 1,
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '500',
      lineHeight: ROW_HEIGHT,
    },
    hours: {
      alignItems: 'flex-end',
      // The first line stands on the line of the day's name.
      paddingVertical: (ROW_HEIGHT - hoursLineHeight) / 2,
    },
    hoursWords: {
      color: design.foreground,
      fontSize: design.labelSize,
      fontVariant: ['tabular-nums'],
      lineHeight: hoursLineHeight,
    },
    closed: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
      lineHeight: hoursLineHeight,
    },
    chevron: {
      width: CHEVRON_WIDTH,
      height: ROW_HEIGHT,
      justifyContent: 'center',
    },
    disabled: {
      opacity: design.disabledOpacity,
    },
    problem: {
      marginTop: design.captionGap,
      color: design.destructiveInk,
      fontSize: design.labelSize,
    },
    fields: {
      gap: design.actionGap,
      paddingTop: design.actionGap,
      paddingBottom: design.actionGap,
    },
    actions: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: design.captionGap,
    },
  })

  return looks
}

prepareLooks(describeLooks)
