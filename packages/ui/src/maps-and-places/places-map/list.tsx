import { type ComponentRef, type Ref, useEffect, useRef, useState } from 'react'
import {
  type KeyDownEvent,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native'
import Svg, { Path } from 'react-native-svg'

import type { Design } from '../../design/design/design'
import { TOUCH_SIDE } from '../../design/design/design'
import {
  prepareStyles,
  useDesign,
  useStyles,
} from '../../design/design-provider'
import { Text } from '../../words-and-labels/text/text'
import type { MapPlace } from './groups'

export interface ShowAll {
  label: string
  onPress: () => void
}

interface PlacesMapListProps {
  title: string
  places: readonly MapPlace[]
  chosenId: string | null
  closeLabel: string
  showMoreLabel: string
  onChoose: (place: MapPlace) => void
  onClose: () => void
  // The way back when none is in view.
  showAll?: ShowAll | undefined
}

// On a wide map the list and the card leave the rest of it free.
export const PANEL_WIDTH = 380

// Hundreds of rows at once would make the map wait.
const ROWS_AT_ONCE = 30

// Everything the map shows, in words: the way in for the keys and for a screen
// reader, and for places that stand on the very same spot.
export function PlacesMapList({
  title,
  places,
  chosenId,
  closeLabel,
  showMoreLabel,
  onChoose,
  onClose,
  showAll,
}: PlacesMapListProps) {
  const styles = useStyles(createStyles)
  const [rowCount, setRowCount] = useState(ROWS_AT_ONCE)

  const closeButton = useRef<ComponentRef<typeof View>>(null)

  const shownPlaces = places.slice(0, rowCount)

  function handleShowMore() {
    setRowCount(rowCount + ROWS_AT_ONCE)
  }

  function handleKeyDown(event: KeyDownEvent) {
    if (event.nativeEvent.key == 'Escape') {
      event.stopPropagation()
      onClose()
    }
  }

  // The keys go on inside what was just opened.
  useEffect(function focusClose() {
    if (Platform.OS == 'web') {
      closeButton.current?.focus()
    }
  }, [])

  return (
    <View
      accessibilityLabel={title}
      onKeyDown={handleKeyDown}
      role="group"
      style={styles.panel}
    >
      <View style={styles.heading}>
        <Text numberOfLines={1} style={styles.title}>
          {title}
        </Text>
        <CloseButton label={closeLabel} onPress={onClose} ref={closeButton} />
      </View>

      <ScrollView style={styles.rows}>
        {shownPlaces.map(function showPlace(place) {
          return (
            <PlaceRow
              chosen={place.id == chosenId}
              key={place.id}
              onChoose={onChoose}
              place={place}
            />
          )
        })}

        {places.length > rowCount && (
          <MoreRow label={showMoreLabel} onPress={handleShowMore} />
        )}

        {showAll != null && places.length == 0 && (
          <MoreRow label={showAll.label} onPress={showAll.onPress} />
        )}
      </ScrollView>
    </View>
  )
}

interface PlaceRowProps {
  place: MapPlace
  chosen: boolean
  onChoose: (place: MapPlace) => void
}

function PlaceRow({ place, chosen, onChoose }: PlaceRowProps) {
  const styles = useStyles(createStyles)

  function handlePress() {
    onChoose(place)
  }

  return (
    <Pressable
      accessibilityRole="button"
      aria-selected={chosen}
      onPress={handlePress}
      style={function pickStyle({ pressed }) {
        return [styles.row, (pressed || chosen) && styles.markedRow]
      }}
    >
      <Text style={styles.rowTitle}>{place.title}</Text>
      {place.description != null && (
        <Text style={styles.rowLine}>{place.description}</Text>
      )}
    </Pressable>
  )
}

interface MoreRowProps {
  label: string
  onPress: () => void
}

function MoreRow({ label, onPress }: MoreRowProps) {
  const styles = useStyles(createStyles)

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={function pickStyle({ pressed }) {
        return [styles.row, pressed && styles.markedRow]
      }}
    >
      <Text style={styles.moreWords}>{label}</Text>
    </Pressable>
  )
}

interface CloseButtonProps {
  label: string
  onPress: () => void
  ref?: Ref<ComponentRef<typeof View>>
}

export function CloseButton({ label, onPress, ref }: CloseButtonProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      onPress={onPress}
      ref={ref}
      style={function pickStyle({ pressed }) {
        return [styles.close, pressed && styles.pressed]
      }}
    >
      <Svg
        fill="none"
        height={20}
        stroke={design.mutedForeground}
        strokeLinecap="round"
        strokeWidth={1.5}
        viewBox="0 0 20 20"
        width={20}
      >
        <Path d="M5 5L15 15M15 5L5 15" />
      </Svg>
    </Pressable>
  )
}

const ROW_PADDING = 16

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    panel: {
      width: '100%',
      maxWidth: PANEL_WIDTH,
      flexShrink: 1,
      overflow: 'hidden',
      borderWidth: 1,
      borderColor: design.border,
      borderRadius: design.radiusPanel,
      borderCurve: 'continuous',
      backgroundColor: design.background,
      boxShadow: design.panelShadow,
    },
    heading: {
      minHeight: TOUCH_SIDE,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingStart: ROW_PADDING,
      borderBottomWidth: 1,
      borderBottomColor: design.border,
    },
    title: {
      flexShrink: 1,
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '600',
    },
    close: {
      width: TOUCH_SIDE,
      height: TOUCH_SIDE,
      alignItems: 'center',
      justifyContent: 'center',
      outlineOffset: -4,
    },
    pressed: {
      opacity: 0.5,
    },
    rows: {
      flexShrink: 1,
    },
    row: {
      minHeight: TOUCH_SIDE,
      justifyContent: 'center',
      gap: 1,
      paddingHorizontal: ROW_PADDING,
      paddingVertical: 8,
      outlineOffset: -3,
    },
    markedRow: {
      backgroundColor: design.accent,
    },
    rowTitle: {
      color: design.foreground,
      fontSize: 15,
      fontWeight: '500',
    },
    rowLine: {
      color: design.mutedForeground,
      fontSize: 13,
    },
    moreWords: {
      color: design.primaryInk,
      fontSize: 15,
      fontWeight: '600',
    },
  })

  return styles
}

prepareStyles(createStyles)
