import { type ReactNode, useState } from 'react'
import { type LayoutChangeEvent, StyleSheet, View } from 'react-native'

import type { StageRoom } from './stage-state'

interface FittedPieceProps {
  room: StageRoom
  // The most it may grow, and the least it may shrink.
  mostTimes: number
  leastTimes?: number
  // Takes all the width there is for a component, before it is fitted.
  isWide?: boolean
  children: ReactNode
}

const WIDEST_PIECE = 860
const SMALLEST_HELPFUL_TIMES = 0.5

// A small component comes closer until it fills its room, and a tall one steps
// back, so that most people see all of it at once.
export function FittedPiece({
  room,
  mostTimes,
  leastTimes = 1,
  isWide = false,
  children,
}: FittedPieceProps) {
  const [ownSize, setOwnSize] = useState<StageRoom | null>(null)
  let times = 1
  let emptyEdge = 0

  if (ownSize != null && ownSize.width > 0 && ownSize.height > 0) {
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

  function measure(layoutEvent: LayoutChangeEvent) {
    setOwnSize(layoutEvent.nativeEvent.layout)
  }

  return (
    <View
      style={[
        looks.piece,
        isWide && looks.widePiece,
        // A smaller piece still keeps its old place, so the edges close in.
        { marginVertical: -emptyEdge, transform: [{ scale: times }] },
      ]}
      onLayout={measure}
    >
      {children}
    </View>
  )
}

const looks = StyleSheet.create({
  piece: {
    maxWidth: '100%',
  },
  widePiece: {
    width: '100%',
    maxWidth: WIDEST_PIECE,
  },
})
