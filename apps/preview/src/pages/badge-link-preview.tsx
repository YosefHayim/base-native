import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { BadgeLink } from 'touchmade/badge-link'
import { design } from 'touchmade/design'
import copy from '@/copy/badge-link.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

function BadgeLinkSample() {
  const [isOpened, setIsOpened] = useState(false)

  function handleOpenPress() {
    setIsOpened(true)
  }

  const isStillClosed = isOpened == false

  if (isStillClosed) {
    return (
      <BadgeLink
        badge={copy.badge}
        entrance="none"
        label={copy.label}
        onPress={handleOpenPress}
      />
    )
  }

  return (
    <View style={looks.stack}>
      <BadgeLink badge={copy.badge} entrance="none" label={copy.label} />
      <Text style={looks.note}>{copy.pressed}</Text>
    </View>
  )
}

export function BadgeLinkPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.joinedNote} title={copy.joinedTitle}>
        <SampleCase api={copy.pressApi} name={copy.pressName} span="half">
          <BadgeLinkSample />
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
