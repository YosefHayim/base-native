import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import type { IconName } from 'touchmade/icon'
import { SplitButton } from 'touchmade/split-button'

import copy from '@/copy/split-button.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'
import { ShowcaseTitle } from '@/docs/component-page/showcase-title'

const WAY_ICONS: readonly IconName[] = ['send', 'clock', 'eye']

export function SplitButtonShowcase() {
  const [chosenWay, setChosenWay] = useState(0)
  const [status, setStatus] = useState(copy.showcaseNothing)
  const ways = copy.showcaseWays
  const way = ways[chosenWay]

  const actions = ways.map(function toAction(otherWay, position) {
    return {
      label: otherWay.label,
      description: otherWay.description,
      icon: WAY_ICONS[position] ?? 'send',
      selected: position == chosenWay,
      onPress: function chooseWay() {
        setChosenWay(position)
      },
    }
  })

  function publish() {
    if (way != null) {
      setStatus(way.result)
    }
  }

  return (
    <ShowcaseSheet>
      <View style={styles.heading}>
        <ShowcaseTitle>{copy.showcaseTitle}</ShowcaseTitle>
        <Text style={styles.line}>{copy.showcaseLine}</Text>
      </View>

      <View style={styles.bottom}>
        <SplitButton
          actions={actions}
          entrance="none"
          label={way?.label ?? ''}
          words={{ moreOptions: copy.menuLabel }}
          onPress={publish}
          size="lg"
          style={styles.button}
        />
        <Text accessibilityLiveRegion="polite" style={styles.status}>
          {status}
        </Text>
      </View>
    </ShowcaseSheet>
  )
}

const styles = StyleSheet.create({
  heading: {
    gap: 4,
  },
  line: {
    color: design.mutedForeground,
    fontSize: 14,
    lineHeight: 20,
  },
  bottom: {
    gap: 12,
  },
  button: {
    alignSelf: 'stretch',
  },
  status: {
    color: design.mutedForeground,
    fontSize: 14,
    textAlign: 'center',
  },
})
