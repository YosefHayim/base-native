import { type ReactNode, useState } from 'react'
import {
  type LayoutChangeEvent,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native'
import { design } from 'touchmade/design'

import { docsColors, readStageColor } from './docs-colors'

export interface Segment<Name extends string> {
  name: Name
  label: string
  // Shown instead of the label, which is then read aloud and shown on hover.
  sign?: ReactNode
}

interface SegmentsProps<Name extends string> {
  label: string
  segments: readonly Segment<Name>[]
  chosen: Name
  onChoose: (name: Name) => void
}

interface SegmentPlace {
  x: number
  width: number
}

// A row of choices. The plate behind the chosen one glides to the next.
export function Segments<Name extends string>({
  label,
  segments,
  chosen,
  onChoose,
}: SegmentsProps<Name>) {
  const [places, setPlaces] = useState<ReadonlyMap<Name, SegmentPlace>>(
    new Map(),
  )
  const chosenPlace = places.get(chosen)

  function showSegment({ name, label: segmentLabel, sign }: Segment<Name>) {
    const isChosen = name == chosen

    function rememberPlace(layoutEvent: LayoutChangeEvent) {
      const { x, width } = layoutEvent.nativeEvent.layout

      setPlaces(function keepOthers(knownPlaces) {
        return new Map(knownPlaces).set(name, { x, width })
      })
    }

    return (
      <Pressable
        key={name}
        accessibilityLabel={sign == null ? undefined : segmentLabel}
        aria-pressed={isChosen}
        role="button"
        style={[
          looks.segment,
          sign != null && looks.signSegment,
          isChosen && chosenPlace == null && looks.plate,
        ]}
        onLayout={rememberPlace}
        onPress={function choose() {
          onChoose(name)
        }}
      >
        {sign}
        {sign == null && (
          <Text style={[looks.label, isChosen && looks.chosenLabel]}>
            {segmentLabel}
          </Text>
        )}
      </Pressable>
    )
  }

  return (
    <View accessibilityLabel={label} role="group" style={looks.row}>
      {chosenPlace != null && (
        <View
          style={[
            looks.plate,
            looks.thumb,
            {
              width: chosenPlace.width,
              transform: [{ translateX: chosenPlace.x }],
            },
          ]}
          testID="segment-thumb"
        />
      )}
      {segments.map(showSegment)}
    </View>
  )
}

const looks = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    padding: 3,
    borderRadius: 11,
    borderCurve: 'continuous',
    backgroundColor: docsColors.fill,
  },
  plate: {
    borderRadius: 8,
    borderCurve: 'continuous',
    backgroundColor: readStageColor('thumb'),
    boxShadow: `0px 1px 2px ${readStageColor('thumbShade')}`,
  },
  thumb: {
    position: 'absolute',
    top: 3,
    bottom: 3,
    left: 0,
  },
  segment: {
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 13,
    borderRadius: 8,
  },
  signSegment: {
    paddingHorizontal: 11,
  },
  label: {
    color: design.mutedForeground,
    fontSize: 13,
    fontWeight: '500',
  },
  chosenLabel: {
    color: design.foreground,
  },
})
