import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import {
  hasRepeatProblem,
  RepeatPicker,
  type RepeatRule,
} from 'touchmade/repeat-picker'
import { type ButtonStatus, StatusButton } from 'touchmade/status-button'

import copy from '@/copy/repeat-picker.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'
import { ShowcaseTitle } from '@/docs/component-page/showcase-title'

import { everySecondWeek, MONDAY } from './repeat-picker-example'

export function RepeatPickerShowcase() {
  const [rule, setRule] = useState<RepeatRule | null>(everySecondWeek)
  const [saving, setSaving] = useState<ButtonStatus>('idle')

  function handleRuleChange(nextRule: RepeatRule | null) {
    setRule(nextRule)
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

      <RepeatPicker
        entrance="none"
        startDate={MONDAY}
        value={rule}
        onValueChange={handleRuleChange}
      />

      <StatusButton
        disabled={rule != null && hasRepeatProblem(rule, MONDAY)}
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
