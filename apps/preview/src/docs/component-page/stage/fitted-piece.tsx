import type { ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'

import { SMALLEST_HELPFUL_TIMES } from './stage-sizes'
import type { StageRoom } from './stage-state'
import { useDrawnSize } from './use-drawn-size'
import { useWasBuiltAhead } from './use-was-built-ahead'

interface FittedPieceProps {
  room: StageRoom
  // While the room is only guessed, the piece waits with its own size.
  isRoomKnown: boolean
  // The most it may grow, and the least it may shrink.
  mostTimes: number
  leastTimes: number
  // Takes all the width there is for a component, before it is fitted.
  isWide?: boolean
  children: ReactNode
}

const WIDEST_PIECE = 860

// A small component comes closer until it fills its room, and a tall one steps
// back, so that most people see all of it at once.
export function FittedPiece({
  room,
  isRoomKnown,
  mostTimes,
  leastTimes,
  isWide = false,
  children,
}: FittedPieceProps) {
  const wasBuiltAhead = useWasBuiltAhead()
  const { size: ownSize, viewRef, measure } = useDrawnSize()
  const isWaiting = ownSize == null || isRoomKnown == false
  let times = 1
  let emptyEdge = 0

  if (isWaiting == false) {
    const widthTimes = Math.max(1, room.width / ownSize.width)
    const heightTimes = room.height / ownSize.height
    const fittingTimes = Math.min(widthTimes, heightTimes, mostTimes)

    // A whole page of pictures would only get hard to read.
    if (heightTimes > SMALLEST_HELPFUL_TIMES) {
      times = Math.max(leastTimes, fittingTimes)
    }
  }

  if (ownSize != null && times < 1) {
    emptyEdge = (ownSize.height * (1 - times)) / 2
  }

  return (
    <View
      ref={viewRef}
      style={[
        styles.piece,
        isWide && styles.widePiece,
        // A smaller piece still keeps its old place, so the edges close in.
        { marginVertical: -emptyEdge, transform: [{ scale: times }] },
      ]}
      // While it waits, EarlyFit has fitted it.
      testID={isWaiting && wasBuiltAhead ? 'waiting-piece' : 'fitted-piece'}
      onLayout={measure}
    >
      {children}
    </View>
  )
}

const styles = StyleSheet.create({
  piece: {
    maxWidth: '100%',
  },
  widePiece: {
    width: '100%',
    maxWidth: WIDEST_PIECE,
  },
})
