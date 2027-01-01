import { type ReactNode, useRef, useState } from 'react'
import { type LayoutChangeEvent, StyleSheet, View } from 'react-native'
import { useDesign } from 'touchmade/design-provider'
import type { ScreenInsets } from 'touchmade/parts/screen-insets'
import { useBackButton } from 'touchmade/parts/use-back-button'

import { MovingScreen } from './moving-screen'
import { rememberPressed } from './screen-focus'
import {
  createMotion,
  type MovesLike,
  placeSheet,
  type ScreenMotion,
  type ScreenMovement,
  type ScreenRoom,
} from './screen-movements'
import { type StackState, stackRules } from './stack-rules'

interface OpenScreen<Screen> {
  id: number
  replacesId?: number | undefined
  startsOver?: boolean
  screen: Screen
  movement: ScreenMovement
  motion: ScreenMotion
  focusPressed: () => void
}

// What a screen of the stack can do. Once another screen covers it, nothing.
export interface ScreenMoves<Screen> {
  open: (screen: Screen, movement?: ScreenMovement) => void
  // Back then skips the screen that was replaced.
  replace: (screen: Screen, movement?: ScreenMovement) => void
  // Nothing before it can be reached any more, as after signing in or paying.
  startOver: (screen: Screen, movement?: ScreenMovement) => void
  goBack: () => void
}

interface StackSettings<Screen> {
  // How the first screens would have opened, so they leave the same way.
  firstMovement?: ScreenMovement
  // False keeps a screen that the back button of a phone or a browser, or a pull
  // from the edge, would close. The buttons on the screen itself still work.
  canLeave?: (screen: Screen) => boolean
  // Show here why it stays.
  onStay?: (screen: Screen) => void
}

// The screens of an app, one over the other. Give it the first screen, or a few
// when the app starts somewhere deeper.
export function useScreenStack<Screen>(
  firstScreens: readonly Screen[],
  { firstMovement = 'push', canLeave, onStay }: StackSettings<Screen> = {},
) {
  const [stack, setStack] = useState<StackState<OpenScreen<Screen>>>(
    function openFirstScreens() {
      const firstEntries = firstScreens.map(function openFirst(screen, place) {
        return {
          id: place,
          screen,
          movement: firstMovement,
          motion: createMotion(true),
          focusPressed() {},
        }
      })

      return { open: firstEntries, leaving: [] }
    },
  )
  const [firstTopId] = useState(firstScreens.length - 1)
  const lastId = useRef(firstTopId)

  function createEntry(screen: Screen, movement: ScreenMovement) {
    lastId.current += 1

    return {
      id: lastId.current,
      screen,
      movement,
      motion: createMotion(false),
      focusPressed: rememberPressed(),
    }
  }

  function pickMoves(entry: OpenScreen<Screen>): ScreenMoves<Screen> {
    return {
      open(screen, movement = 'push') {
        const nextEntry = createEntry(screen, movement)

        setStack(function openNext(current) {
          return stackRules.openOver(current, entry.id, nextEntry)
        })
      },
      replace(screen, movement = 'push') {
        const nextEntry = {
          ...createEntry(screen, movement),
          replacesId: entry.id,
          focusPressed: entry.focusPressed,
        }

        setStack(function openNext(current) {
          return stackRules.openOver(current, entry.id, nextEntry)
        })
      },
      startOver(screen, movement = 'push') {
        const nextEntry = { ...createEntry(screen, movement), startsOver: true }

        setStack(function openNext(current) {
          return stackRules.openOver(current, entry.id, nextEntry)
        })
      },
      goBack() {
        setStack(function closeTop(current) {
          return stackRules.close(current, entry.id)
        })
      },
    }
  }

  // Says whether the screen left.
  function leave(entry: OpenScreen<Screen>) {
    if (canLeave?.(entry.screen) == false) {
      onStay?.(entry.screen)
      return false
    }

    pickMoves(entry).goBack()
    return true
  }

  const topEntry = stack.open.at(-1)

  return {
    stack,
    topId: topEntry?.id,
    topScreen: topEntry?.screen,
    firstTopId,
    isAtStart: topEntry?.id == firstTopId,
    canGoBack: stackRules.canGoBack(stack),
    pickMoves,
    leave,
    // Closes the screen in front, for the back button of a phone or a browser.
    close(screenId: number | undefined) {
      if (topEntry != null && topEntry.id == screenId) {
        leave(topEntry)
      }
    },
    // Without a movement, for what opens while something else covers the app.
    openAtOnce(screen: Screen) {
      const nextEntry = {
        ...createEntry(screen, 'push'),
        motion: createMotion(true),
      }

      setStack(function openNext(current) {
        const coveredEntry = current.open.at(-1)

        if (coveredEntry == null) {
          return current
        }

        return stackRules.openOver(current, coveredEntry.id, nextEntry)
      })
    },
    finishArriving(entryId: number) {
      setStack(function dropReplaced(current) {
        return stackRules.finishArriving(current, entryId)
      })
    },
    finishLeaving(entry: OpenScreen<Screen>) {
      setStack(function dropGone(current) {
        return stackRules.finishLeaving(current, entry.id)
      })
    },
  }
}

interface ScreenStackProps<Screen> {
  stack: ReturnType<typeof useScreenStack<Screen>>
  insets: ScreenInsets
  movesLike: MovesLike
  // Something else covers the whole stack, such as a call.
  isCovered?: boolean
  // What a screen reader says when the screen opens.
  nameScreen: (screen: Screen) => string
  // The insets are those of the place that this screen gets.
  showScreen: (
    screen: Screen,
    moves: ScreenMoves<Screen>,
    insets: ScreenInsets,
  ) => ReactNode
}

export function ScreenStack<Screen>({
  stack,
  insets,
  movesLike,
  isCovered = false,
  nameScreen,
  showScreen,
}: ScreenStackProps<Screen>) {
  const design = useDesign()
  const [room, setRoom] = useState<ScreenRoom>({ width: 0, height: 0 })
  const { open, leaving } = stack.stack

  useBackButton(stack.canGoBack && isCovered == false, function goBack() {
    stack.close(stack.topId)
  })

  function measureRoom({ nativeEvent }: LayoutChangeEvent) {
    const { width, height } = nativeEvent.layout

    setRoom({ width, height })
  }

  const entries = [...open, ...leaving]
  const sheetPlace = placeSheet(room, insets, movesLike)

  return (
    <View
      style={[styles.room, { backgroundColor: design.background }]}
      onLayout={measureRoom}
    >
      {entries.map(function showEntry(entry, place) {
        const moves = stack.pickMoves(entry)
        const isSheet = entry.movement == 'sheet'
        let screenInsets = insets

        if (isSheet) {
          screenInsets = sheetPlace.insets
        }

        return (
          <MovingScreen
            key={entry.id}
            covering={entries[place + 1]}
            isBehind={entry.id != stack.topId || isCovered}
            isLeaving={leaving.includes(entry)}
            motion={entry.motion}
            movement={entry.movement}
            movesLike={movesLike}
            name={nameScreen(entry.screen)}
            room={room}
            takesFocus={entry.id > stack.firstTopId}
            onArrived={function finishArriving() {
              stack.finishArriving(entry.id)
            }}
            onLeaving={entry.focusPressed}
            onGone={function finishLeaving() {
              stack.finishLeaving(entry)
            }}
            {...(isSheet && { box: sheetPlace.box })}
            {...(stack.canGoBack &&
              entry.movement == 'push' && {
                onSwipeBack: function swipeAway() {
                  return stack.leave(entry)
                },
              })}
          >
            {showScreen(entry.screen, moves, screenInsets)}
          </MovingScreen>
        )
      })}
    </View>
  )
}

const styles = StyleSheet.create({
  room: {
    flex: 1,
    minHeight: 0,
    overflow: 'hidden',
  },
})
