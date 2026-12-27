import { BadgeGroup } from 'base-native/badge-group'
import { design } from 'base-native/design'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import copy from '@/copy/badge-group.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

function BadgeGroupSample() {
  const [isOpened, setIsOpened] = useState(false)

  function handleOpenPress() {
    setIsOpened(true)
  }

  const isStillClosed = isOpened == false

  if (isStillClosed) {
    return (
      <BadgeGroup
        badge={copy.badge}
        entrance="none"
        label={copy.label}
        onPress={handleOpenPress}
      />
    )
  }

  return (
    <View style={looks.stack}>
      <BadgeGroup badge={copy.badge} entrance="none" label={copy.label} />
      <Text style={looks.note}>{copy.pressed}</Text>
    </View>
  )
}

export function BadgeGroupPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.joinedNote} title={copy.joinedTitle}>
        <SampleCase api={copy.pressApi} name={copy.pressName} span="half">
          <BadgeGroupSample />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}

const looks = StyleSheet.create({
  stack: {
    gap: design.captionGap,
  },
  note: {
    color: design.mutedForeground,
    fontSize: design.labelSize,
  },
})
