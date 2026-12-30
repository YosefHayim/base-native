import { StyleSheet, Text, View } from 'react-native'
import { DeepCarouselCard } from 'touchmade/deep-carousel'
import { design } from 'touchmade/design'

import copy from '@/copy/deep-carousel.json'

import {
  type PhotoLight,
  type PhotoScene,
  ScenePicture,
} from '@/examples/media/photo-grid-scenes'

interface RoomView {
  scene: PhotoScene
  light: PhotoLight
}

const views: readonly RoomView[] = [
  { scene: 'boat', light: 'golden' },
  { scene: 'meadow', light: 'noon' },
  { scene: 'peaks', light: 'morning' },
  { scene: 'lake', light: 'dusk' },
  { scene: 'pines', light: 'mist' },
]

interface Room {
  name: string
  line: string
  price: string
}

// Called as a function, because the carousel counts the cards in it.
export function drawRooms(rooms: readonly Room[] = copy.rooms) {
  return rooms.map(function drawRoom(room, roomNumber) {
    const { scene, light } = views[roomNumber] ?? {
      scene: 'hut',
      light: 'noon',
    }

    return (
      <DeepCarouselCard key={room.name} label={room.name}>
        <View style={styles.picture}>
          <ScenePicture light={light} mirrored={false} scene={scene} />
        </View>

        <View style={styles.words}>
          <Text numberOfLines={1} style={styles.name}>
            {room.name}
          </Text>
          <Text numberOfLines={1} style={styles.line}>
            {room.line}
          </Text>
          <Text style={styles.price}>{room.price}</Text>
        </View>
      </DeepCarouselCard>
    )
  })
}

const styles = StyleSheet.create({
  picture: {
    flex: 1,
    overflow: 'hidden',
  },
  words: {
    gap: 2,
    padding: 16,
  },
  name: {
    color: design.foreground,
    fontSize: 17,
    fontWeight: '600',
  },
  line: {
    color: design.mutedForeground,
    fontSize: 13,
  },
  price: {
    marginTop: 6,
    color: design.foreground,
    fontSize: 15,
    fontWeight: '600',
  },
})
