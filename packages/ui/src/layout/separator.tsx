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
import { prepareStyles, useDesign, useStyles } from '../design/design-provider'
import { CheckMark } from '../icons/check-mark'
import { ChevronDownIcon } from '../icons/single/chevron-down-glyph'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { FloatingPanel } from '../overlays/floating-panel'
import { describePanelLooks } from '../overlays/panel-looks'
import { PanelRow } from '../overlays/panel-row'
import { Text } from '../words-and-labels/text'

export type SeparatorOrientation = 'horizontal' | 'vertical'

interface SeparatorProps {
  orientation?: SeparatorOrientation
  decorative?: boolean
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

type SeparatorLook = Styles['horizontal'] | Styles['vertical']

export function Separator({
  orientation = 'horizontal',
  decorative = true,
  style,
  entrance,
}: SeparatorProps) {
  const styles = useStyles(createStyles)
  const chosenLook = pickSeparatorLook(orientation, styles)

  if (decorative) {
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
  const styles = useStyles(createStyles)
  const { rows } = useStyles(describePanelLooks)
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
    <View style={[styles.jumpLine, style]}>
      <Pressable
        accessibilityRole="button"
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        onPress={open}
        ref={nameRef}
        style={styles.jumpName}
      >
        {function showName({ pressed }) {
          return (
            <View
              style={[styles.name, (pressed || isOpen) && styles.namePressed]}
            >
              <Text numberOfLines={1} style={styles.nameWords}>
                {thisPlace.label}
              </Text>
              <ChevronDownIcon color={design.mutedForeground} width={14} />
            </View>
          )
        }}
      </Pressable>

      <View style={styles.jumpRule} />

      {thisPlace.detail != null && (
        <Text style={styles.detail}>{thisPlace.detail}</Text>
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
  const styles = useStyles(createStyles)
  const panel = useStyles(describePanelLooks)

  return (
    <PanelRow
      isChosen={isHere}
      onPress={onPress}
      role="option"
      style={styles.place}
    >
      <View style={panel.markSlot}>{isHere && <CheckMark />}</View>
      <Text
        style={[panel.words, isHere && panel.wordsChosen, styles.placeName]}
      >
        {place.label}
      </Text>
      {place.detail != null && (
        <Text style={styles.detail}>{place.detail}</Text>
      )}
    </PanelRow>
  )
}

const JUMP_LINE_HEIGHT = 44
const LEAST_LIST_WIDTH = 220
const MOST_LIST_WIDTH = 320

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    horizontal: {
      height: 1,
      width: '100%',
      backgroundColor: design.border,
    },
    vertical: {
      width: 1,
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
      height: 1,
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

  return styles
}

type Styles = ReturnType<typeof createStyles>

function pickSeparatorLook(
  orientation: SeparatorOrientation,
  styles: Styles,
): SeparatorLook {
  switch (orientation) {
    case 'horizontal':
      return styles.horizontal

    case 'vertical':
      return styles.vertical
  }
}

prepareStyles(createStyles)
