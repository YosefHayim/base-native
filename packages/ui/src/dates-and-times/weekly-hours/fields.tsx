import { useRef, useState } from 'react'
import { StyleSheet, View, type ViewInstance } from 'react-native'
import { Button } from '../../buttons/button/button'
import type { Design } from '../../design/design/design'
import { prepareStyles, useStyles } from '../../design/design-provider'
import { useWords } from '../../hooks/use-words'
import { CloseIcon } from '../../icons/single/close-glyph'
import { Text } from '../../words-and-labels/text/text'
import { TimeField } from '../time-picker/field'
import { readClockTime, writeClockTime } from '../time-picker/rules'
import { TimeWheels } from '../time-picker/wheels'
import { englishTimePickerWords, type TimeFormat } from '../time-picker/words'
import type { HoursProblem, OpenHours } from './rules'

interface HourFieldProps {
  label: string
  value: string
  onValueChange: (time: string) => void
  format: TimeFormat
  minuteStep: number
  isInvalid: boolean
}

interface WeeklyHoursFieldsProps {
  hours: OpenHours
  onHoursChange: (hours: OpenHours) => void
  onRemove: () => void
  names: { opens: string; closes: string; remove: string }
  // Under the fields: a problem, or that they close on the next day.
  note: string
  problem: HoursProblem | null
  format: TimeFormat
  minuteStep: number
}

// The two times of one opening, and the button that takes it away.
export function WeeklyHoursFields({
  hours,
  onHoursChange,
  onRemove,
  names,
  note,
  problem,
  format,
  minuteStep,
}: WeeklyHoursFieldsProps) {
  const styles = useStyles(createStyles)
  const hasProblem = problem != null

  function handleOpeningChange(opens: string) {
    onHoursChange({ ...hours, opens })
  }

  function handleClosingChange(closes: string) {
    onHoursChange({ ...hours, closes })
  }

  return (
    <View>
      <View style={styles.line}>
        <HourField
          format={format}
          isInvalid={hasProblem}
          label={names.opens}
          minuteStep={minuteStep}
          value={hours.opens}
          onValueChange={handleOpeningChange}
        />

        <Text aria-hidden={true} style={styles.dash}>
          –
        </Text>

        <HourField
          format={format}
          isInvalid={hasProblem}
          label={names.closes}
          minuteStep={minuteStep}
          value={hours.closes}
          onValueChange={handleClosingChange}
        />

        <Button
          entrance="none"
          icon={<CloseIcon height={16} width={16} />}
          label={names.remove}
          size="icon"
          variant="ghost"
          onPress={onRemove}
        />
      </View>

      {note != '' && (
        <Text style={[styles.note, hasProblem && styles.problem]}>{note}</Text>
      )}
    </View>
  )
}

function HourField({
  label,
  value,
  onValueChange,
  format,
  minuteStep,
  isInvalid,
}: HourFieldProps) {
  const styles = useStyles(createStyles)
  const words = useWords('timePicker', englishTimePickerWords, { title: label })
  const field = useRef<ViewInstance>(null)
  const [isOpen, setIsOpen] = useState(false)
  const time = readClockTime(value)
  const limits = { minuteStep, earliest: null, latest: null }

  // An emptied field goes back to its time: hours always have two ends.
  function handleTimeChange(nextTime: number | null) {
    if (nextTime == null || nextTime == time) {
      return
    }

    onValueChange(writeClockTime(nextTime))
  }

  function toggleWheels() {
    setIsOpen(isOpen == false)
  }

  function closeWheels() {
    setIsOpen(false)
  }

  return (
    <View ref={field} collapsable={false} style={styles.field}>
      <TimeField
        disabled={false}
        format={format}
        invalid={isInvalid}
        isOpen={isOpen}
        label={label}
        words={words}
        limits={limits}
        placeholder=""
        time={time}
        onOpenPress={toggleWheels}
        onTimeChange={handleTimeChange}
      />

      <TimeWheels
        anchorRef={field}
        format={format}
        isOpen={isOpen}
        words={words}
        limits={limits}
        time={time}
        onClose={closeWheels}
        onTimeChange={handleTimeChange}
      />
    </View>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    line: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: design.captionGap,
    },
    field: {
      flexBasis: 0,
      flexGrow: 1,
      minWidth: 0,
    },
    dash: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
      lineHeight: design.controlHeight,
    },
    note: {
      marginTop: design.captionGap,
      color: design.mutedForeground,
      fontSize: design.labelSize,
    },
    problem: {
      color: design.destructiveInk,
    },
  })

  return styles
}

prepareStyles(createStyles)
