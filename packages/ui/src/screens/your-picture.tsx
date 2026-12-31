import { type ReactNode, useState } from 'react'
import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native'

import { useRightToLeft } from '../hooks/use-right-to-left'
import { CallFloatingTile } from './call-floating-tile'
import type { TileCorner, TileRoom, TileSize } from './call-rules'
import { type CallWords, useCallWords } from './call-screen/words'
import { NO_INSETS, type ScreenInsets } from './screen-insets'

interface YourPictureProps {
  // Your own video. Without it, nothing is shown.
  children?: ReactNode
  // The size of the screen it floats in. Nothing is shown before it is known.
  room: TileSize
  // Makes room for a warning under it.
  raised?: boolean
  insets?: ScreenInsets
  words?: Partial<CallWords> | undefined
  style?: StyleProp<ViewStyle>
}

const YOUR_PICTURE_SIZE = { width: 104, height: 146 }
const ROOM_OVER_YOUR_PICTURE = 112
const ROOM_UNDER_YOUR_PICTURE = 144
const WARNING_HEIGHT = 64
const SIDE_GAP = 16

// Your own picture, small in a corner. It can be moved to another corner.
export function YourPicture({
  children,
  room,
  raised = false,
  insets = NO_INSETS,
  words: passedWords,
  style,
}: YourPictureProps) {
  const words = useCallWords(passedWords)
  const isRightToLeft = useRightToLeft()
  let firstCorner: TileCorner = 'topRight'

  if (isRightToLeft) {
    firstCorner = 'topLeft'
  }

  const [corner, setCorner] = useState<TileCorner>(firstCorner)

  if (children == null || room.width <= 0) {
    return null
  }

  let bottom = insets.bottom + ROOM_UNDER_YOUR_PICTURE

  // Moves up by itself, so it never lies on the words.
  if (raised) {
    bottom += WARNING_HEIGHT
  }

  const place: TileRoom = {
    room,
    tile: YOUR_PICTURE_SIZE,
    edges: {
      top: insets.top + ROOM_OVER_YOUR_PICTURE,
      bottom,
      side: SIDE_GAP,
    },
  }

  return (
    <View pointerEvents="box-none" style={[StyleSheet.absoluteFill, style]}>
      <CallFloatingTile
        corner={corner}
        label={words.yourPicture}
        moveLabel={words.moveToCorner}
        place={place}
        onCornerChange={setCorner}
      >
        {children}
      </CallFloatingTile>
    </View>
  )
}
