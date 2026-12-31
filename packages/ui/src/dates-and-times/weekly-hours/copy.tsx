import { useRef, useState } from 'react'
import { StyleSheet, View, type ViewInstance } from 'react-native'
import { Button } from '../../buttons/button/button'
import { ChipGroup } from '../../choices/chip-group/chip-group'
import type { Design } from '../../design/design/design'
import { prepareStyles, useStyles } from '../../design/design-provider'
import { CopyIcon } from '../../icons/single/copy-glyph'
import { FloatingPanel } from '../../overlays/floating-panel/floating-panel'
import { WEEK_DAYS, type WeekDay } from './rules'
import { type WeeklyHoursWords, writeShortDayName } from './words'

interface WeeklyHoursCopyProps {
  dayName: string
  otherDays: readonly WeekDay[]
  onCopy: (days: readonly WeekDay[]) => void
  locale: string
  words: WeeklyHoursWords
}

// Gives the hours of one day to other days.
export function WeeklyHoursCopy({
  dayName,
  otherDays,
  onCopy,
  locale,
  words,
}: WeeklyHoursCopyProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [chosenDays, setChosenDays] = useState<readonly string[]>([])
  const styles = useStyles(createStyles)
  const opener = useRef<ViewInstance>(null)

  function handleOpen() {
    setChosenDays([])
    setIsOpen(true)
  }

  function handleClose() {
    setIsOpen(false)
  }

  function handleCopy() {
    const daysToFill = WEEK_DAYS.filter(function isChosen(day) {
      return chosenDays.includes(day)
    })

    setIsOpen(false)
    onCopy(daysToFill)
  }

  const dayChips = otherDays.map(function toChip(day) {
    return { value: day, label: writeShortDayName(day, locale) }
  })
  const title = words.copyTo(dayName)

  return (
    <>
      <View ref={opener} collapsable={false}>
        <Button
          entrance="none"
          icon={<CopyIcon height={16} width={16} />}
          label={words.copyHours}
          size="sm"
          variant="ghost"
          onPress={handleOpen}
        />
      </View>

      <FloatingPanel
        anchorRef={opener}
        isOpen={isOpen}
        keys="dialog"
        label={title}
        mostWidth={PANEL_WIDTH}
        onClose={handleClose}
      >
        <View style={styles.panel}>
          <ChipGroup
            chips={dayChips}
            entrance="none"
            label={title}
            type="multiple"
            value={chosenDays}
            onValueChange={setChosenDays}
          />

          <Button
            disabled={chosenDays.length == 0}
            entrance="none"
            icon={<CopyIcon color="primaryForeground" height={16} width={16} />}
            label={words.copy}
            onPress={handleCopy}
          />
        </View>
      </FloatingPanel>
    </>
  )
}

const PANEL_WIDTH = 280

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    panel: {
      width: PANEL_WIDTH,
      gap: design.dialogGap,
      padding: design.dialogGap,
    },
  })

  return styles
}

prepareStyles(createStyles)
