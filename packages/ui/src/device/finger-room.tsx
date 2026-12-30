import { Platform, StyleSheet, View } from 'react-native'

import { useIsFinger } from '../hooks/use-is-finger'

const COMFORTABLE_TOUCH_SIDE = 44

interface FingerRoomProps {
  // How far it reaches past each side of the control.
  margin: number
}

// How much is missing on each side until a finger hits the control easily.
export function readFingerMargin(controlSize: number): number {
  return Math.max((COMFORTABLE_TOUCH_SIDE - controlSize) / 2, 0)
}

// A browser ignores hitSlop, so on its touch screens a larger unseen square in
// the control takes the press. A mouse is exact, and needs no more room.
export function FingerRoom({ margin }: FingerRoomProps) {
  const isFinger = useIsFinger()

  if (Platform.OS != 'web' || isFinger == false) {
    return null
  }

  const reachPastEachSide = {
    top: -margin,
    bottom: -margin,
    left: -margin,
    right: -margin,
  }

  return <View style={[styles.room, reachPastEachSide]} />
}

const styles = StyleSheet.create({
  room: {
    position: 'absolute',
  },
})
