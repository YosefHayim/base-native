import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { BadgeLink } from 'touchmade/badge-link'
import { design } from 'touchmade/design'
import copy from '@/copy/badge-link.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

function BadgeLinkExample() {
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
    <View style={styles.stack}>
      <BadgeLink badge={copy.badge} entrance="none" label={copy.label} />
      <Text style={styles.note}>{copy.pressed}</Text>
    </View>
  )
}

export function BadgeLinkExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.joinedNote} title={copy.joinedTitle}>
        <ExampleCase api={copy.pressApi} name={copy.pressName} span="half">
          <BadgeLinkExample />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

const styles = StyleSheet.create({
  stack: {
    gap: design.captionGap,
  },
  note: {
    color: design.mutedForeground,
    fontSize: design.labelSize,
  },
})
