import { Pressable, StyleSheet, View } from 'react-native'
import { Button } from '../../buttons/button/button'
import { Switch } from '../../choices/switch/switch'
import type { Design } from '../../design/design/design'
import {
  prepareStyles,
  useDesign,
  useStyles,
} from '../../design/design-provider'
import { ChevronDownIcon } from '../../icons/single/chevron-down-glyph'
import { ChevronUpIcon } from '../../icons/single/chevron-up-glyph'
import { PlusIcon } from '../../icons/single/plus-glyph'
import { Text } from '../../words-and-labels/text/text'
import type { TimeFormat } from '../time-picker/words'
import { WeeklyHoursCopy } from './copy'
import { WeeklyHoursFields } from './fields'
import { WeeklyHoursRibbon } from './ribbon'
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
} from './rules'
import { type WeeklyHoursWords, writeDayName, writeHours } from './words'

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
  const styles = useStyles(createStyles)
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
    <View style={styles.day}>
      <View style={styles.top}>
        <View style={styles.switch}>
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
          aria-disabled={disabled}
          aria-expanded={showsFields}
          aria-hidden={isOpen == false}
          disabled={disabled || isOpen == false}
          style={styles.title}
          onPress={handleTitlePress}
        >
          <Text
            adjustsFontSizeToFit={true}
            numberOfLines={1}
            style={[styles.dayName, disabled && styles.disabled]}
          >
            {dayName}
          </Text>

          <View style={[styles.hours, disabled && styles.disabled]}>
            {isOpen == false && (
              <Text style={styles.closed}>{words.closed}</Text>
            )}

            {[...hoursWords.entries()].map(function showHours([
              place,
              oneOpening,
            ]) {
              return (
                // Two openings may say the same until the owner changes one.
                <Text key={`${place}-${oneOpening}`} style={styles.hoursWords}>
                  {oneOpening}
                </Text>
              )
            })}
          </View>

          <View style={styles.chevron}>
            {isOpen && isExpanded == false && (
              <ChevronDownIcon color={design.mutedForeground} width={16} />
            )}
            {showsFields && (
              <ChevronUpIcon color={design.mutedForeground} width={16} />
            )}
          </View>
        </Pressable>
      </View>

      <View style={disabled && styles.disabled}>
        <WeeklyHoursRibbon day={day} weekHours={weekHours} />
      </View>

      {hasHiddenProblem && (
        <Text style={styles.problem}>
          {writeProblem(firstProblem, nextDayName, words)}
        </Text>
      )}

      {showsFields && (
        <View style={styles.fields}>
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

          <View style={styles.actions}>
            <Button
              disabled={moreHours == null}
              entrance="none"
              icon={<PlusIcon height={16} width={16} />}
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

function createStyles(design: Design) {
  const hoursLineHeight = design.labelSize * 1.5

  const styles = StyleSheet.create({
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
      lineHeight: hoursLineHeight,
      paddingVertical: (ROW_HEIGHT - hoursLineHeight) / 2,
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

  return styles
}

prepareStyles(createStyles)
