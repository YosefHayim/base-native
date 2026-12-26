import { Button } from 'base-native/button'
import { theme } from 'base-native/theme'
import { WheelPicker } from 'base-native/wheel-picker'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/wheel-picker.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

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
        <Text style={looks.line}>{copy.showcaseTitle}</Text>
        <Text accessibilityLiveRegion="polite" style={looks.time}>
          {brewTime.join(' ')}
        </Text>
      </View>

      <Button
        entrance="none"
        isDisabled={isOpen}
        label={copy.showcaseChange}
        variant="outline"
        onPress={handleChangePress}
      />

      <WheelPicker
        chosenIds={brewTime}
        columns={TIMER_COLUMNS}
        entrance="fade"
        labels={{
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

const looks = StyleSheet.create({
  line: {
    color: theme.mutedForeground,
    fontSize: 13,
  },
  time: {
    color: theme.foreground,
    fontSize: 30,
    fontWeight: '600',
    letterSpacing: -0.8,
  },
})
