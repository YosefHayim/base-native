import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import type { IconName } from 'touchmade/icon'
import { SplitButton } from 'touchmade/split-button'

import copy from '@/copy/split-button.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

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
      <View style={looks.heading}>
        <Text style={looks.title}>{copy.showcaseTitle}</Text>
        <Text style={looks.line}>{copy.showcaseLine}</Text>
      </View>

      <View style={looks.bottom}>
        <SplitButton
          actions={actions}
          entrance="none"
          label={way?.label ?? ''}
          words={{ moreOptions: copy.menuLabel }}
          onPress={publish}
          size="lg"
          style={looks.button}
        />
        <Text accessibilityLiveRegion="polite" style={looks.status}>
          {status}
        </Text>
      </View>
    </ShowcaseSheet>
  )
}

const looks = StyleSheet.create({
  heading: {
    gap: 4,
  },
  title: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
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
