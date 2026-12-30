import type { ReactNode } from 'react'
import { Animated, Pressable, StyleSheet, View } from 'react-native'
import type { Design } from '../design/design'
import { prepareStyles, useDesign, useStyles } from '../design/design-provider'
import { Icon } from '../icons/icon'
import { Text } from '../words-and-labels/text'
import { PhotoCell } from './photo-grid-cell'
import { isWholeDayChosen } from './photo-grid-choice'
import {
  DAY_HEIGHT,
  type GridLayout,
  listDaysInWindow,
  listPhotosInWindow,
  type PhotoGridPhoto,
  type PlacedDay,
} from './photo-grid-layout'
import type { GridZoom, LayerMove } from './photo-grid-zoom'

export interface LayerPart<Photo extends PhotoGridPhoto> {
  chosenIds: ReadonlySet<string>
  isSelecting: boolean
  focusedIndex: number
  isMovedByKeys: boolean
  chooseDay: (day: string) => string
  renderPhoto: ((photo: Photo) => ReactNode) | undefined
  onPhotoPress: (index: number) => void
  onPhotoLongPress: (index: number) => void
  onPhotoFocus: (index: number) => void
  onDayPress: (day: PlacedDay) => void
}

interface PhotoLayerProps<Photo extends PhotoGridPhoto>
  extends LayerPart<Photo> {
  layout: GridLayout<Photo>
  windowTop: number
  windowHeight: number
  width: number
  zoom: GridZoom | null
  share: Animated.Value
  isRightToLeft: boolean
}

interface DayHeadingProps {
  day: PlacedDay
  isSelecting: boolean
  isWholeDay: boolean
  chooseDay: (day: string) => string
  onPress: (day: PlacedDay) => void
}

// One whole grid with one number of columns. During a pinch there are two, and
// the one with larger photos lies on top.
export function PhotoLayer<Photo extends PhotoGridPhoto>({
  layout,
  windowTop,
  windowHeight,
  width,
  zoom,
  share,
  isRightToLeft,
  chosenIds,
  isSelecting,
  focusedIndex,
  isMovedByKeys,
  chooseDay,
  renderPhoto,
  onPhotoPress,
  onPhotoLongPress,
  onPhotoFocus,
  onDayPress,
}: PhotoLayerProps<Photo>) {
  const styles = useStyles(createStyles)
  const move = pickMove(zoom, layout.columns)
  const drawnWindow = readDrawnWindow({ windowTop, windowHeight, move })
  const photos = listPhotosInWindow(layout, drawnWindow)
  const days = listDaysInWindow(layout.days, drawnWindow)

  const isTabStopInSight = photos.some(function isFocused(placed) {
    return placed.index == focusedIndex
  })
  let tabStop = focusedIndex

  if (isTabStopInSight == false) {
    tabStop = photos[0]?.index ?? 0
  }

  const chosenList = [...chosenIds]

  return (
    <Animated.View
      style={[
        styles.layer,
        { height: layout.height },
        zoom != null && styles.moving,
        move != null && describeMove({ move, share, width, isRightToLeft }),
        zoom != null && { opacity: pickOpacity(zoom, layout.columns, share) },
      ]}
    >
      {days.map(function showDay(day) {
        return (
          <DayHeading
            chooseDay={chooseDay}
            day={day}
            isSelecting={isSelecting}
            isWholeDay={isWholeDayChosen(chosenList, day.photoIds)}
            key={day.id}
            onPress={onDayPress}
          />
        )
      })}

      {photos.map(function showPhoto({ photo, index, left, top }) {
        return (
          <PhotoCell
            hasFocus={isMovedByKeys && index == focusedIndex}
            index={index}
            isChosen={chosenIds.has(photo.id)}
            isSelecting={isSelecting}
            isTabStop={index == tabStop}
            key={photo.id}
            left={left}
            onFocus={onPhotoFocus}
            onLongPress={onPhotoLongPress}
            onPress={onPhotoPress}
            photo={photo}
            renderPhoto={renderPhoto}
            side={layout.side}
            top={top}
          />
        )
      })}
    </Animated.View>
  )
}

function DayHeading({
  day,
  isSelecting,
  isWholeDay,
  chooseDay,
  onPress,
}: DayHeadingProps) {
  const design = useDesign()
  const styles = useStyles(createStyles)

  function press() {
    onPress(day)
  }

  return (
    <View style={[styles.day, { top: day.top }]}>
      <Text
        accessibilityRole="header"
        numberOfLines={1}
        style={styles.dayWords}
      >
        {day.words}
      </Text>

      {isSelecting && (
        <Pressable
          accessibilityLabel={chooseDay(day.words)}
          accessibilityRole="checkbox"
          aria-checked={isWholeDay}
          hitSlop={8}
          onPress={press}
          style={[styles.dayRing, isWholeDay && styles.wholeDayRing]}
        >
          {isWholeDay && (
            <Icon
              color={design.primaryForeground}
              height={15}
              name="check"
              strokeWidth={2.4}
              width={15}
            />
          )}
        </Pressable>
      )}
    </View>
  )
}

function pickMove(zoom: GridZoom | null, columns: number) {
  if (zoom == null) {
    return null
  }

  if (columns == zoom.toColumns) {
    return zoom.arriving
  }

  return zoom.leaving
}

// A grid that is drawn smaller shows more rows.
function readDrawnWindow({
  windowTop,
  windowHeight,
  move,
}: {
  windowTop: number
  windowHeight: number
  move: LayerMove | null
}) {
  let extra = windowHeight / 2

  if (move != null) {
    const smallestScale = Math.min(...move.scale)

    extra += windowHeight * (1 / smallestScale - 1)
  }

  return {
    top: windowTop - extra,
    bottom: windowTop + windowHeight * 1.5 + extra,
  }
}

function describeMove({
  move,
  share,
  width,
  isRightToLeft,
}: {
  move: LayerMove
  share: Animated.Value
  width: number
  isRightToLeft: boolean
}) {
  let originX = move.origin.x
  let across = move.across

  // The grid is measured from its start, a transform always from the left.
  if (isRightToLeft) {
    originX = width - originX
    across = [-across[0], -across[1]]
  }

  function runFrom(amounts: [number, number]) {
    return share.interpolate({ inputRange: [0, 1], outputRange: amounts })
  }

  return {
    transformOrigin: `${originX}px ${move.origin.y}px`,
    transform: [
      { translateX: runFrom(across) },
      { translateY: runFrom(move.down) },
      { scale: runFrom(move.scale) },
    ],
  }
}

// The grid with the smaller photos always covers the whole width, so it lies
// below and only the other one fades.
function pickOpacity(zoom: GridZoom, columns: number, share: Animated.Value) {
  const isOnTop = columns == Math.min(zoom.fromColumns, zoom.toColumns)

  if (isOnTop == false) {
    return 1
  }

  if (columns == zoom.toColumns) {
    return share
  }

  return share.interpolate({ inputRange: [0, 1], outputRange: [1, 0] })
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    layer: {
      position: 'absolute',
      top: 0,
      start: 0,
      end: 0,
      backgroundColor: design.background,
    },
    moving: {
      pointerEvents: 'none',
    },
    day: {
      position: 'absolute',
      start: 0,
      end: 0,
      height: DAY_HEIGHT,
      flexDirection: 'row',
      alignItems: 'flex-end',
      justifyContent: 'space-between',
      gap: 12,
      paddingBottom: 9,
    },
    dayWords: {
      flexShrink: 1,
      color: design.foreground,
      fontSize: 15,
      fontWeight: '600',
      letterSpacing: -0.2,
      lineHeight: 20,
    },
    dayRing: {
      width: 22,
      height: 22,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1.5,
      borderColor: design.emptyControl,
      borderRadius: 11,
    },
    wholeDayRing: {
      borderColor: design.chosenControl,
      backgroundColor: design.primary,
    },
  })

  return styles
}

prepareStyles(createStyles)
