import { theme } from 'base-native/theme'
import { Toggle } from 'base-native/toggle'
import { useState } from 'react'
import { StyleSheet, View } from 'react-native'

import copy from '@/copy/toggle.json'

function ControlledToggle() {
  const [isPressed, setIsPressed] = useState(false)

  function handlePressedChange(nextPressed: boolean) {
    setIsPressed(nextPressed)
  }

  return (
    <Toggle pressed={isPressed} onPressedChange={handlePressedChange}>
      {copy.controlledLabel}
    </Toggle>
  )
}

function OutlineToggle() {
  return (
    <Toggle defaultPressed variant="outline">
      {copy.outlineLabel}
    </Toggle>
  )
}

export function TogglePreview() {
  return (
    <View style={looks.row}>
      <ControlledToggle />
      <OutlineToggle />
    </View>
  )
}

const looks = StyleSheet.create({
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: theme.actionGap,
  },
})
