import { StyleSheet, View } from 'react-native'
import { design } from 'touchmade/design'

interface PlaceDotProps {
  chosen?: boolean
}

// Where somebody is, on a map. As large as the pin of a stop with its edge.
export function PlaceDot({ chosen = false }: PlaceDotProps) {
  return (
    <View style={styles.room}>
      <View style={[styles.dot, chosen && styles.chosen]} />
    </View>
  )
}

// The blue that maps on phones have for the person, in light and dark.
export const PLACE_BLUE = '#2f7cf6'
const PLACE_EDGE = '#ffffff'

const ROOM_SIDE = 28
const DOT_SIDE = 20

const styles = StyleSheet.create({
  room: {
    width: ROOM_SIDE,
    height: ROOM_SIDE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dot: {
    width: DOT_SIDE,
    height: DOT_SIDE,
    borderWidth: 3,
    borderColor: PLACE_EDGE,
    borderRadius: DOT_SIDE / 2,
    backgroundColor: PLACE_BLUE,
    boxShadow: design.panelShadow,
  },
  chosen: {
    transform: [{ scale: 1.3 }],
  },
})
