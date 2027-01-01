import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'
import { WheelPicker } from 'touchmade/wheel-picker'

import copy from '@/copy/wheel-picker.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'

const TIMER_COLUMNS = [
  { id: 'minutes', choices: copy.showcaseMinutes.map(toChoice) },
  { id: 'seconds', choices: copy.showcaseSeconds.map(toChoice) },
]

export function WheelPickerShowcase() {
  const [brewTime, setBrewTime] = useState<readonly string[]>([
    '4 min',
    '00 sec',
  ])
  const [isOpen, setIsOpen] = useState(false)

  function handleChangePress() {
    setIsOpen(true)
  }

  return (
    <ShowcaseSheet>
      <View>
        <Text style={styles.line}>{copy.showcaseTitle}</Text>
        <Text accessibilityLiveRegion="polite" style={styles.time}>
          {brewTime.join(' ')}
        </Text>
      </View>

      <Button
        entrance="none"
        disabled={isOpen}
        label={copy.showcaseChange}
        variant="outline"
        onPress={handleChangePress}
      />

      <WheelPicker
        value={brewTime}
        columns={TIMER_COLUMNS}
        entrance="fade"
        words={{
          title: copy.showcasePickerTitle,
          cancel: copy.cancel,
          confirm: copy.confirm,
        }}
        open={isOpen}
        onConfirm={setBrewTime}
        onOpenChange={setIsOpen}
      />
    </ShowcaseSheet>
  )
}

function toChoice(label: string) {
  return { id: label, label }
}

const styles = StyleSheet.create({
  line: {
    color: design.mutedForeground,
    fontSize: 13,
  },
  time: {
    color: design.foreground,
    fontSize: 30,
    fontWeight: '600',
    letterSpacing: -0.8,
  },
})
