import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import { type ButtonStatus, StatusButton } from 'touchmade/status-button'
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
        <Text style={styles.line}>{copy.showcaseLine}</Text>
      </View>

      <WeeklyHours
        entrance="none"
        value={weekHours}
        onValueChange={handleHoursChange}
      />

      <StatusButton
        disabled={hasHoursProblem(weekHours)}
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

const styles = StyleSheet.create({
  line: {
    color: design.mutedForeground,
    fontSize: 13,
    lineHeight: 19,
  },
})
