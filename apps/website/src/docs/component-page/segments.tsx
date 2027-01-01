import { type ReactNode, useState } from 'react'
import {
  type LayoutChangeEvent,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native'
import { design } from 'touchmade/design'
import { useRadioKeys } from 'touchmade-source/hooks/use-radio-keys'

import { docsColors, readStageColor } from '@/docs/theme/docs-colors'

export interface Segment<Name extends string> {
  name: Name
  label: string
  // Without hasLabels it stands instead of the label, which is then read aloud
  // and shown on hover.
  sign?: ReactNode
}

interface SegmentsProps<Name extends string> {
  label: string
  segments: readonly Segment<Name>[]
  chosen: Name
  // Shows the label beside the sign.
  hasLabels?: boolean
  // Lets the arrow keys choose.
  isRadioGroup?: boolean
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
  hasLabels = false,
  isRadioGroup = false,
  onChoose,
}: SegmentsProps<Name>) {
  const [places, setPlaces] = useState<ReadonlyMap<Name, SegmentPlace>>(
    new Map(),
  )
  const chosenPlace = places.get(chosen)

  const readRadioParts = useRadioKeys({
    ids: segments.map(function readName(segment) {
      return segment.name
    }),
    chosenId: chosen,
    onChoose: function chooseByKey(id) {
      const nextSegment = segments.find(function hasName(segment) {
        return segment.name == id
      })

      if (nextSegment != null) {
        onChoose(nextSegment.name)
      }
    },
  })

  function showSegment({ name, label: segmentLabel, sign }: Segment<Name>) {
    const isChosen = name == chosen
    const isSignOnly = sign != null && hasLabels == false
    const buttonParts = { role: 'button', 'aria-pressed': isChosen } as const

    function rememberPlace(layoutEvent: LayoutChangeEvent) {
      const { x, width } = layoutEvent.nativeEvent.layout

      setPlaces(function keepOthers(knownPlaces) {
        return new Map(knownPlaces).set(name, { x, width })
      })
    }

    return (
      <Pressable
        key={name}
        {...(isSignOnly && { accessibilityLabel: segmentLabel })}
        {...(isRadioGroup == false && buttonParts)}
        {...(isRadioGroup && readRadioParts(name))}
        style={[
          styles.segment,
          sign != null && styles.signSegment,
          isChosen && chosenPlace == null && styles.plate,
        ]}
        onLayout={rememberPlace}
        onPress={function choose() {
          onChoose(name)
        }}
      >
        {sign}
        {isSignOnly == false && (
          <Text style={[styles.label, isChosen && styles.chosenLabel]}>
            {segmentLabel}
          </Text>
        )}
      </Pressable>
    )
  }

  return (
    <View
      accessibilityLabel={label}
      style={styles.row}
      {...(isRadioGroup == false && { role: 'group' })}
      {...(isRadioGroup && { role: 'radiogroup' })}
    >
      {chosenPlace != null && (
        <View
          style={[
            styles.plate,
            styles.thumb,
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

const styles = StyleSheet.create({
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
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    paddingHorizontal: 13,
    borderRadius: 8,
  },
  signSegment: {
    gap: 6,
    paddingHorizontal: 10,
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
