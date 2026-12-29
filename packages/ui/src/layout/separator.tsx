import { useEffect, useEffectEvent, useRef, useState } from 'react'
import {
  Pressable,
  type StyleProp,
  StyleSheet,
  View,
  type ViewInstance,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareLooks, useDesign, useLooks } from '../design/design-provider'
import { Text } from '../design/text'
import { CheckMark } from '../icons/check-mark'
import { ChevronDownMark } from '../icons/marks'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { FloatingPanel } from '../overlays/floating-panel'
import { describePanelLooks } from '../overlays/panel-looks'
import { PanelRow } from '../overlays/panel-row'

export type SeparatorOrientation = 'horizontal' | 'vertical'

interface SeparatorProps {
  orientation?: SeparatorOrientation
  decorative?: boolean
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

type SeparatorLook = Looks['horizontal'] | Looks['vertical']

export function Separator({
  orientation = 'horizontal',
  decorative = true,
  style,
  entrance,
}: SeparatorProps) {
  const looks = useLooks(describeLooks)
  const chosenLook = pickSeparatorLook(orientation, looks)

  const isDecorative = decorative

  if (isDecorative) {
    return (
      <Entrance preset={entrance} style={[chosenLook, style]}>
        <View accessibilityRole="none" accessible={false} />
      </Entrance>
    )
  }

  return (
    <Entrance preset={entrance} style={[chosenLook, style]}>
      <View accessibilityRole="none" />
    </Entrance>
  )
}

export interface JumpPlace {
  id: string
  label: string
  // At the end of the line, such as how much follows until the next one.
  detail?: string
}

interface JumpSeparatorProps {
  // Every part of the list, in order.
  places: readonly JumpPlace[]
  // The part that starts under this line.
  value: string
  onValueChange: (id: string) => void
  style?: StyleProp<ViewStyle>
}

// The line above one part of a long list. Its name opens all the others, so the
// line that stays at the top of the screen is also the way through the list.
export function JumpSeparator({
  places,
  value,
  onValueChange,
  style,
}: JumpSeparatorProps) {
  const looks = useLooks(describeLooks)
  const { rows } = useLooks(describePanelLooks)
  const design = useDesign()
  const nameRef = useRef<ViewInstance>(null)
  const [isOpen, setIsOpen] = useState(false)
  const chosenId = useRef<string | null>(null)

  const tellChoice = useEffectEvent(function tellChoice() {
    if (chosenId.current != null) {
      onValueChange(chosenId.current)
      chosenId.current = null
    }
  })

  // The closed panel gives the focus back to this line first. A browser would
  // otherwise stop the list on its way.
  useEffect(
    function jumpOnceClosed() {
      if (isOpen == false) {
        tellChoice()
      }
    },
    [isOpen],
  )

  const thisPlace = places.find(function startsHere(place) {
    return place.id == value
  })

  function open() {
    setIsOpen(true)
  }

  function close() {
    setIsOpen(false)
  }

  if (thisPlace == null) {
    return null
  }

  return (
    <View style={[looks.jumpLine, style]}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded: isOpen }}
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        onPress={open}
        ref={nameRef}
        style={looks.jumpName}
      >
        {function showName({ pressed }) {
          return (
            <View
              style={[looks.name, (pressed || isOpen) && looks.namePressed]}
            >
              <Text numberOfLines={1} style={looks.nameWords}>
                {thisPlace.label}
              </Text>
              <ChevronDownMark color={design.mutedForeground} size={14} />
            </View>
          )
        }}
      </Pressable>

      <View style={looks.jumpRule} />

      {thisPlace.detail != null && (
        <Text style={looks.detail}>{thisPlace.detail}</Text>
      )}

      <FloatingPanel
        anchorRef={nameRef}
        canShrink
        isOpen={isOpen}
        keys="menu"
        label={thisPlace.label}
        leastWidth={LEAST_LIST_WIDTH}
        mostWidth={MOST_LIST_WIDTH}
        onClose={close}
        role="listbox"
        scrolls
        style={rows}
      >
        {places.map(function showPlace(place) {
          return (
            <PlaceRow
              isHere={place.id == value}
              key={place.id}
              onPress={function jump() {
                close()
                chosenId.current = place.id
              }}
              place={place}
            />
          )
        })}
      </FloatingPanel>
    </View>
  )
}

interface PlaceRowProps {
  place: JumpPlace
  isHere: boolean
  onPress: () => void
}

function PlaceRow({ place, isHere, onPress }: PlaceRowProps) {
  const looks = useLooks(describeLooks)
  const panel = useLooks(describePanelLooks)

  return (
    <PanelRow
      isChosen={isHere}
      onPress={onPress}
      role="option"
      style={looks.place}
    >
      <View style={panel.markSlot}>{isHere && <CheckMark />}</View>
      <Text style={[panel.words, isHere && panel.wordsChosen, looks.placeName]}>
        {place.label}
      </Text>
      {place.detail != null && <Text style={looks.detail}>{place.detail}</Text>}
    </PanelRow>
  )
}

const separatorThickness = 1
const JUMP_LINE_HEIGHT = 44
const LEAST_LIST_WIDTH = 220
const MOST_LIST_WIDTH = 320

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    horizontal: {
      height: separatorThickness,
      width: '100%',
      backgroundColor: design.border,
    },
    vertical: {
      width: separatorThickness,
      height: design.controlHeight,
      backgroundColor: design.border,
    },
    // Filled, because the list passes under it while it stays at the top.
    jumpLine: {
      flexDirection: 'row',
      alignItems: 'center',
      alignSelf: 'stretch',
      gap: design.actionGap,
      backgroundColor: design.background,
    },
    jumpName: {
      flexShrink: 1,
      minHeight: JUMP_LINE_HEIGHT,
      justifyContent: 'center',
      // The words stand at the edge of the list, and the plate reaches out.
      marginStart: -design.actionGap,
      marginEnd: -design.actionGap / 2,
    },
    name: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 2,
      minHeight: design.controlHeightSmall,
      paddingHorizontal: design.actionGap,
      borderRadius: design.radiusMedium,
      borderCurve: 'continuous',
    },
    namePressed: {
      backgroundColor: design.secondary,
    },
    nameWords: {
      flexShrink: 1,
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '600',
    },
    jumpRule: {
      flex: 1,
      minWidth: 16,
      height: separatorThickness,
      backgroundColor: design.border,
    },
    detail: {
      color: design.mutedForeground,
      fontSize: 13,
      fontVariant: ['tabular-nums'],
    },
    place: {
      minHeight: JUMP_LINE_HEIGHT,
    },
    placeName: {
      flex: 1,
    },
  })

  return looks
}

type Looks = ReturnType<typeof describeLooks>

function pickSeparatorLook(
  orientation: SeparatorOrientation,
  looks: Looks,
): SeparatorLook {
  switch (orientation) {
    case 'horizontal':
      return looks.horizontal

    case 'vertical':
      return looks.vertical
  }
}

prepareLooks(describeLooks)
