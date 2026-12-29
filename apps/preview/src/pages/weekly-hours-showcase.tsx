import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Button, type ButtonStatus } from 'touchmade/button'
import { design } from 'touchmade/design'
import {
  hasHoursProblem,
  type WeekHours,
  WeeklyHours,
} from 'touchmade/weekly-hours'

import copy from '@/copy/weekly-hours.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

export function WeeklyHoursShowcase() {
  const [weekHours, setWeekHours] = useState<WeekHours>(copy.salonHours)
  const [saving, setSaving] = useState<ButtonStatus>('idle')
  const hasProblem = hasHoursProblem(weekHours)

  function handleHoursChange(nextWeekHours: WeekHours) {
    setWeekHours(nextWeekHours)
    setSaving('idle')
  }

  function handleSave() {
    setSaving('done')
  }

  return (
    <ShowcaseSheet>
      <View>
        <Text style={looks.title}>{copy.showcaseTitle}</Text>
        <Text style={looks.line}>{copy.showcaseLine}</Text>
      </View>

      <WeeklyHours
        entrance="none"
        value={weekHours}
        onValueChange={handleHoursChange}
      />

      <Button
        disabled={hasProblem}
        disabledReason={copy.fixFirst}
        words={{ finished: copy.saved }}
        entrance="none"
        label={copy.save}
        status={saving}
        onPress={handleSave}
        onStatusChange={setSaving}
      />
    </ShowcaseSheet>
  )
}

const looks = StyleSheet.create({
  title: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
  line: {
    color: design.mutedForeground,
    fontSize: 13,
    lineHeight: 19,
  },
})
