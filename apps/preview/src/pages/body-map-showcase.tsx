import { BodyMap, type BodyMapValue } from 'base-native/body-map'
import { Button } from 'base-native/button'
import { design } from 'base-native/design'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/body-map.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

export function BodyMapShowcase() {
  const [pain, setPain] = useState<BodyMapValue>(PAIN_AT_START)
  const hasPain = Object.keys(pain).length > 0

  function startAgain() {
    setPain({})
  }

  return (
    <ShowcaseSheet>
      <View style={looks.heading}>
        <Text style={looks.title}>{copy.showcaseTitle}</Text>
        <Text style={looks.line}>{copy.showcaseLine}</Text>
      </View>

      <BodyMap
        label={copy.showcaseTitle}
        onValueChange={setPain}
        value={pain}
      />

      <View style={looks.answer}>
        <Text accessibilityLiveRegion="polite" style={looks.sentence}>
          {writePain(pain)}
        </Text>

        <Button
          disabled={hasPain == false}
          entrance="none"
          label={copy.showcaseClear}
          onPress={startAgain}
          size="sm"
          variant="ghost"
        />
      </View>
    </ShowcaseSheet>
  )
}

const PAIN_AT_START: BodyMapValue = { 'right-knee': 3, 'lower-back': 1 }

function writePain(pain: BodyMapValue): string {
  const strongestFirst = Object.entries(pain).sort(function compareLevels(
    [, level],
    [, otherLevel],
  ) {
    return otherLevel - level
  })

  if (strongestFirst.length == 0) {
    return copy.showcaseEmpty
  }

  const places = strongestFirst.map(function writePlace([areaId, level]) {
    const areaName = areaId.split('-').join(' ')

    return `${areaName} ${copy.showcaseLevels[level]}`
  })

  const sentence = `${places.join(', ')}.`

  return `${sentence.slice(0, 1).toUpperCase()}${sentence.slice(1)}`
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
    fontSize: 13,
    lineHeight: 19,
  },
  answer: {
    alignItems: 'center',
    gap: 8,
  },
  sentence: {
    minHeight: 44,
    color: design.foreground,
    fontSize: 15,
    lineHeight: 22,
    textAlign: 'center',
  },
})
