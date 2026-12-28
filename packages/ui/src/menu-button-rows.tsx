import { Children, type ReactNode, useState } from 'react'
import {
  type LayoutChangeEvent,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  Platform,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native'
import type { Direction } from './direction'
import {
  type MenuPlace,
  placeOnStage,
  ROWS_PADDING,
  readRowLight,
} from './menu-button-place'
import { glide, MENU_CORNER, type ThreadPicture } from './menu-button-thread'
import { useRightToLeft } from './use-right-to-left'

export type RowHeights = Readonly<Record<number, number>>

interface MenuRowsProps {
  children: ReactNode
  isOpen: boolean
  isMoving: boolean
  place: MenuPlace
  picture: ThreadPicture
  rowHeights: RowHeights
  onMeasureRow: (order: number, height: number) => void
}

interface MenuRowProps {
  children: ReactNode
  height: number | undefined
  light: number
  onMeasure: (height: number) => void
}

// The rows lie still in the menu, and the loop of the thread uncovers them one
// after the other.
export function MenuRows({
  children,
  isOpen,
  isMoving,
  place,
  picture,
  rowHeights,
  onMeasureRow,
}: MenuRowsProps) {
  const isRightToLeft = useRightToLeft()
  const [scrolled, setScrolled] = useState(0)
  const { menuLeft, menuRight, menuTop } = place.room
  const opening = placeOnStage(place, picture)
  const openMenu = placeOnStage(place, {
    left: menuLeft,
    right: menuRight,
    top: menuTop,
    bottom: menuTop + place.height,
  })
  const direction = pickDirection(isRightToLeft)
  let touches: 'auto' | 'none' = 'none'
  let listWidth = openMenu.width
  let listLeft = 0

  // The words ride along with the edge that moves away from the button. They
  // never get so little room that they break into two lines.
  if (isMoving) {
    listWidth = Math.max(opening.width, openMenu.width * NARROWEST_LIST)
  }

  if (isRightToLeft) {
    listLeft = opening.width - listWidth
  }

  // On its way back nothing in it can be pressed any more.
  if (isOpen) {
    touches = 'auto'
  }

  const roomForWords = glide(opening.width / openMenu.width, {
    from: 0.35,
    until: 0.6,
  })

  function rememberScroll(event: NativeSyntheticEvent<NativeScrollEvent>) {
    setScrolled(event.nativeEvent.contentOffset.y)
  }

  function readLight(order: number) {
    const rowHeight = rowHeights[order]

    if (rowHeight == null) {
      return 0
    }

    let rowTop = ROWS_PADDING + addRowHeights(rowHeights, order) - scrolled

    // A menu that opens above its button begins with the lowest row.
    if (place.upwards == -1) {
      rowTop = place.height - rowTop - rowHeight
    }

    const light = readRowLight({
      rowTop,
      rowHeight,
      openedHeight: picture.bottom - menuTop,
      menuHeight: place.height,
    })

    return light * roomForWords
  }

  return (
    <View
      aria-hidden={isOpen == false}
      pointerEvents={touches}
      style={[looks.opening, opening]}
    >
      <ScrollView
        alwaysBounceVertical={false}
        contentContainerStyle={looks.rows}
        dir={direction}
        onScroll={rememberScroll}
        scrollEventThrottle={32}
        style={[
          LIST_LOOK,
          describePhoneDirection(direction),
          {
            left: listLeft,
            top: openMenu.top - opening.top,
            width: listWidth,
            height: openMenu.height,
          },
        ]}
      >
        {Children.toArray(children).map(function showRow(row, order) {
          function measureRow(height: number) {
            onMeasureRow(order, height)
          }

          return (
            <MenuRow
              height={rowHeights[order]}
              // biome-ignore lint/suspicious/noArrayIndexKey: a row is only known by its place
              key={order}
              light={readLight(order)}
              onMeasure={measureRow}
            >
              {row}
            </MenuRow>
          )
        })}
      </ScrollView>
    </View>
  )
}

// Keeps its height while it is too narrow for its words, so no row below jumps.
function MenuRow({ children, height, light, onMeasure }: MenuRowProps) {
  function measure(event: LayoutChangeEvent) {
    onMeasure(event.nativeEvent.layout.height)
  }

  return (
    <View
      style={{
        height,
        opacity: light,
        transform: [{ translateY: (light - 1) * ROW_RISE }],
      }}
    >
      <View onLayout={measure}>{children}</View>
    </View>
  )
}

export function addRowHeights(heights: RowHeights, rowCount: number): number {
  let total = 0

  for (const [order, height] of Object.entries(heights)) {
    if (Number(order) < rowCount) {
      total += height
    }
  }

  return total
}

function pickDirection(isRightToLeft: boolean): Direction {
  if (isRightToLeft) {
    return 'rtl'
  }

  return 'ltr'
}

// A phone reads the direction from the style, a browser from the element.
export function describePhoneDirection(direction: Direction) {
  if (Platform.OS == 'web') {
    return null
  }

  return { direction }
}

// The end of a long menu doesn't scroll the page behind it.
const LIST_LOOK = {
  position: 'absolute',
  overscrollBehavior: 'contain',
} as const
const NARROWEST_LIST = 0.85
const ROW_RISE = 14
const ROWS_INSET = 20

const looks = StyleSheet.create({
  opening: {
    position: 'absolute',
    overflow: 'hidden',
    borderRadius: MENU_CORNER,
  },
  rows: {
    paddingHorizontal: ROWS_INSET,
    paddingVertical: ROWS_PADDING,
  },
})
