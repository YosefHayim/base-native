import { StyleSheet, View } from 'react-native'
import { Button } from 'touchmade/button'

import copy from '@/copy/confetti.json'

interface PaperPiece {
  across: number
  color: string
  down: number
  height: number
  tilt: string
  width: number
}

export function ConfettiCardPicture() {
  return (
    <View style={styles.stage}>
      <Button entrance="none" label={copy.sampleLabel} />
      {PAPER.map(showPiece)}
    </View>
  )
}

function showPiece(piece: PaperPiece) {
  const pieceLook = {
    start: piece.across,
    top: piece.down,
    width: piece.width,
    height: piece.height,
    backgroundColor: piece.color,
    transform: [{ rotate: piece.tilt }],
  }

  return <View key={piece.tilt} style={[styles.piece, pieceLook]} />
}

const RED = '#FF5D5D'
const YELLOW = '#FFB52E'
const GREEN = '#2CC08F'
const BLUE = '#3E9BFF'
const VIOLET = '#9A6BFF'
const PINK = '#FF7EB9'

// A shower stopped in the air. Nothing moves in the gallery.
const PAPER: readonly PaperPiece[] = [
  { across: 22, color: BLUE, down: 58, height: 12, tilt: '32deg', width: 6 },
  { across: 46, color: YELLOW, down: 22, height: 9, tilt: '14deg', width: 9 },
  { across: 70, color: RED, down: 48, height: 13, tilt: '-28deg', width: 6 },
  { across: 84, color: GREEN, down: 8, height: 17, tilt: '52deg', width: 4 },
  { across: 104, color: VIOLET, down: 32, height: 9, tilt: '-12deg', width: 9 },
  { across: 122, color: PINK, down: 4, height: 13, tilt: '20deg', width: 6 },
  { across: 138, color: YELLOW, down: 44, height: 5, tilt: '-40deg', width: 9 },
  { across: 156, color: BLUE, down: 16, height: 10, tilt: '66deg', width: 9 },
  { across: 176, color: RED, down: 54, height: 17, tilt: '-62deg', width: 4 },
  { across: 192, color: GREEN, down: 28, height: 12, tilt: '38deg', width: 6 },
  { across: 212, color: PINK, down: 66, height: 9, tilt: '8deg', width: 9 },
  { across: 36, color: VIOLET, down: 98, height: 5, tilt: '-22deg', width: 9 },
  {
    across: 200,
    color: YELLOW,
    down: 104,
    height: 13,
    tilt: '74deg',
    width: 6,
  },
]

const styles = StyleSheet.create({
  stage: {
    alignSelf: 'stretch',
    height: 150,
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingBottom: 22,
  },
  piece: {
    position: 'absolute',
    borderRadius: 2,
  },
})
