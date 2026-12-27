import { Button } from 'base-native/button'
import { design } from 'base-native/design'
import {
  type FloorDoor,
  type FloorLights,
  type FloorOpening,
  FloorPlan,
  type FloorRoom,
} from 'base-native/floor-plan'
import { Slider } from 'base-native/slider'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/floor-plan.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

export function FloorPlanShowcase() {
  const [lights, setLights] = useState<FloorLights>(eveningLights)
  const [chosenId, setChosenId] = useState<string | null>('living')

  const litRooms = flatRooms.filter(function isLit(room) {
    return readPercent(lights, room.id) > 0
  })
  const chosenRoom = flatRooms.find(function isChosen(room) {
    return room.id == chosenId
  })

  function dimChosenRoom(thumbs: readonly number[]) {
    const percent = thumbs[0] ?? 0

    if (chosenRoom != null) {
      setLights({ ...lights, [chosenRoom.id]: percent / 100 })
    }
  }

  function turnAllOff() {
    setLights({})
  }

  function turnEveningOn() {
    setLights(eveningLights)
  }

  return (
    <ShowcaseSheet>
      <View style={looks.heading}>
        <Text style={looks.title}>{copy.showcaseTitle}</Text>
        <Text accessibilityLiveRegion="polite" style={looks.line}>
          {writeLightCount(litRooms.length)}
        </Text>
      </View>

      <FloorPlan
        doors={flatDoors}
        label={copy.showcaseTitle}
        onSelectedChange={setChosenId}
        onValueChange={setLights}
        rooms={flatRooms}
        selected={chosenId}
        value={lights}
        windows={flatWindows}
      />

      {chosenRoom != null && (
        <View style={looks.dimmer}>
          <View style={looks.heading}>
            <Text style={looks.roomName}>{chosenRoom.label}</Text>
            <Text style={looks.percent}>
              {`${readPercent(lights, chosenRoom.id)}%`}
            </Text>
          </View>

          <Slider
            entrance="none"
            label={chosenRoom.label}
            onValueChange={dimChosenRoom}
            value={[readPercent(lights, chosenRoom.id)]}
          />
        </View>
      )}

      {litRooms.length > 0 && (
        <Button
          entrance="none"
          label={copy.showcaseAllOff}
          onPress={turnAllOff}
          variant="outline"
        />
      )}

      {litRooms.length == 0 && (
        <Button
          entrance="none"
          label={copy.showcaseEvening}
          onPress={turnEveningOn}
          variant="outline"
        />
      )}
    </ShowcaseSheet>
  )
}

const eveningLights: FloorLights = { living: 0.8, kitchen: 1, study: 0.45 }

// The flat in meters, from its upper left corner.
const flatRooms: FloorRoom[] = [
  {
    id: 'living',
    label: copy.livingRoom,
    description: '21.5°',
    points: [
      [0, 0],
      [5.4, 0],
      [5.4, 3],
      [3.8, 3],
      [3.8, 4.4],
      [0, 4.4],
    ],
  },
  {
    id: 'kitchen',
    label: copy.kitchen,
    description: '22°',
    points: [
      [5.4, 0],
      [9.6, 0],
      [9.6, 3],
      [5.4, 3],
    ],
  },
  {
    id: 'hall',
    label: copy.hall,
    points: [
      [3.8, 3],
      [9.6, 3],
      [9.6, 4.6],
      [3.8, 4.6],
    ],
  },
  {
    id: 'bedroom',
    label: copy.bedroom,
    description: '19°',
    points: [
      [0, 4.4],
      [3.8, 4.4],
      [3.8, 7.8],
      [0, 7.8],
    ],
  },
  {
    id: 'bath',
    label: copy.bath,
    description: '23°',
    points: [
      [3.8, 4.6],
      [6.3, 4.6],
      [6.3, 7.8],
      [3.8, 7.8],
    ],
  },
  {
    id: 'study',
    label: copy.study,
    description: '20°',
    points: [
      [6.3, 4.6],
      [9.6, 4.6],
      [9.6, 7.8],
      [6.3, 7.8],
    ],
  },
]

const flatDoors: FloorDoor[] = [
  { from: [5.4, 0.8], to: [5.4, 2.2], swing: 'none' },
  { from: [3.8, 3.3], to: [3.8, 4.2], swing: 'right' },
  { from: [9.2, 3], to: [8.3, 3], swing: 'right' },
  { from: [3.3, 4.4], to: [2.4, 4.4], swing: 'left' },
  { from: [4.2, 4.6], to: [5.1, 4.6], swing: 'right' },
  { from: [6.7, 4.6], to: [7.6, 4.6], swing: 'right' },
  { from: [9.6, 4.3], to: [9.6, 3.4], swing: 'left' },
]

const flatWindows: FloorOpening[] = [
  { from: [1.2, 0], to: [3.8, 0] },
  { from: [0, 1.4], to: [0, 3.2] },
  { from: [6.5, 0], to: [8.6, 0] },
  { from: [0, 5.2], to: [0, 6.9] },
  { from: [4.6, 7.8], to: [5.5, 7.8] },
  { from: [7.1, 7.8], to: [8.9, 7.8] },
]

function readPercent(lights: FloorLights, roomId: string): number {
  const level = lights[roomId] ?? 0

  return Math.round(level * 100)
}

function writeLightCount(count: number): string {
  if (count == 0) {
    return copy.showcaseNoneOn
  }

  if (count == 1) {
    return copy.showcaseOneOn
  }

  return `${count} ${copy.showcaseManyOn}`
}

const looks = StyleSheet.create({
  heading: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
  },
  title: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
  line: {
    color: design.mutedForeground,
    fontSize: 13,
  },
  dimmer: {
    gap: 12,
  },
  roomName: {
    color: design.foreground,
    fontSize: 15,
    fontWeight: '500',
    letterSpacing: -0.2,
  },
  percent: {
    color: design.mutedForeground,
    fontSize: 13,
    fontVariant: ['tabular-nums'],
  },
})
