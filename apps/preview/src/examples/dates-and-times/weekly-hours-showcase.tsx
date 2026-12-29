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
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'
import { ShowcaseTitle } from '@/docs/component-page/showcase-title'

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
        <ShowcaseTitle>{copy.showcaseTitle}</ShowcaseTitle>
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
        doneLabel={copy.saved}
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
  line: {
    color: design.mutedForeground,
    fontSize: 13,
    lineHeight: 19,
  },
})
