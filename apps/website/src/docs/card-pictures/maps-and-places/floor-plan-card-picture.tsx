import { StyleSheet } from 'react-native'
import {
  type FloorDoor,
  type FloorOpening,
  FloorPlan,
  type FloorRoom,
} from 'touchmade/floor-plan'

import copy from '@/copy/floor-plan.json'

export function FloorPlanCardPicture() {
  return (
    <FloorPlan
      defaultValue={{ living: 1 }}
      doors={doors}
      rooms={rooms}
      style={styles.plan}
      windows={windows}
    />
  )
}

const rooms: FloorRoom[] = [
  {
    id: 'living',
    label: copy.livingRoom,
    points: [
      [0, 0],
      [4.2, 0],
      [4.2, 5],
      [0, 5],
    ],
  },
  {
    id: 'kitchen',
    label: copy.kitchen,
    points: [
      [4.2, 0],
      [7, 0],
      [7, 2.5],
      [4.2, 2.5],
    ],
  },
  {
    id: 'bath',
    label: copy.bath,
    points: [
      [4.2, 2.5],
      [7, 2.5],
      [7, 5],
      [4.2, 5],
    ],
  },
]

const doors: FloorDoor[] = [
  { from: [4.2, 0.8], to: [4.2, 1.8], swing: 'none' },
  { from: [4.2, 4.5], to: [4.2, 3.7], swing: 'right' },
]

const windows: FloorOpening[] = [
  { from: [1, 0], to: [3.2, 0] },
  { from: [0, 1.6], to: [0, 3.4] },
]

const styles = StyleSheet.create({
  plan: {
    width: 200,
    alignSelf: 'center',
  },
})
