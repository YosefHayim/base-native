import { BadgeGroup } from 'base-native/badge-group'
import { theme } from 'base-native/theme'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/badge-group.json'

export function BadgeGroupPreview() {
  const [isOpened, setIsOpened] = useState(false)

  function handleOpenPress() {
    setIsOpened(true)
  }

  const isStillClosed = isOpened == false

  if (isStillClosed) {
    return (
      <BadgeGroup
        badge={copy.badge}
        label={copy.label}
        onPress={handleOpenPress}
      />
    )
  }

  return (
    <View style={looks.stack}>
      <BadgeGroup badge={copy.badge} label={copy.label} />
      <Text style={looks.note}>{copy.pressed}</Text>
    </View>
  )
}

const looks = StyleSheet.create({
  stack: {
    gap: theme.captionGap,
  },
  note: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
})
