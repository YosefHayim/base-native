import {
  type FloorDoor,
  type FloorItem,
  type FloorOpening,
  FloorPlan,
  type FloorRoom,
} from 'touchmade/floor-plan'

import copy from '@/copy/floor-plan.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

export function FloorPlanExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.placesNote} title={copy.placesTitle}>
        <ExampleCase
          api={copy.restaurantApi}
          name={copy.restaurantName}
          span="half"
        >
          <FloorPlan
            defaultSelected="table-4"
            doors={restaurantDoors}
            items={restaurantTables}
            label={copy.restaurantLabel}
            rooms={restaurantRooms}
            switchable={false}
            windows={restaurantWindows}
          />
        </ExampleCase>

        <ExampleCase api={copy.officeApi} name={copy.officeName} span="half">
          <FloorPlan
            defaultSelected="oak"
            doors={officeDoors}
            label={copy.officeLabel}
            rooms={officeRooms}
            switchable={false}
            windows={officeWindows}
          />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

const restaurantRooms: FloorRoom[] = [
  {
    id: 'dining',
    label: copy.diningRoom,
    points: [
      [0, 0],
      [6.4, 0],
      [6.4, 7.6],
      [0, 7.6],
    ],
  },
  {
    id: 'terrace',
    label: copy.terrace,
    points: [
      [6.4, 0],
      [9.6, 0],
      [9.6, 7.6],
      [6.4, 7.6],
    ],
  },
]

const restaurantDoors: FloorDoor[] = [
  { from: [6.4, 3], to: [6.4, 4.6], swing: 'none' },
  { from: [2.7, 7.6], to: [3.7, 7.6], swing: 'left' },
]

const restaurantWindows: FloorOpening[] = [
  { from: [0, 1.4], to: [0, 3.4] },
  { from: [0, 4.4], to: [0, 6.4] },
  { from: [9.6, 1], to: [9.6, 6.6] },
]

const restaurantTables: FloorItem[] = [
  {
    id: 'table-1',
    label: '1',
    shape: 'round',
    center: [1.5, 2.2],
    width: 1.1,
    height: 1.1,
    seats: 4,
    state: 'busy',
  },
  {
    id: 'table-2',
    label: '2',
    shape: 'long',
    center: [4.3, 2.2],
    width: 2.3,
    height: 1,
    seats: 6,
  },
  {
    id: 'table-3',
    label: '3',
    shape: 'round',
    center: [1.5, 4.9],
    width: 1.1,
    height: 1.1,
    seats: 4,
  },
  {
    id: 'table-4',
    label: '4',
    shape: 'long',
    center: [4.3, 4.9],
    width: 2.3,
    height: 1,
    seats: 6,
  },
  {
    id: 'table-5',
    label: '5',
    shape: 'round',
    center: [8, 1.9],
    width: 1.1,
    height: 1.1,
    seats: 2,
  },
  {
    id: 'table-6',
    label: '6',
    shape: 'round',
    center: [8, 3.9],
    width: 1.1,
    height: 1.1,
    seats: 2,
    state: 'busy',
  },
  {
    id: 'table-7',
    label: '7',
    shape: 'round',
    center: [8, 5.9],
    width: 1.1,
    height: 1.1,
    seats: 2,
    state: 'closed',
  },
]

const officeRooms: FloorRoom[] = [
  {
    id: 'oak',
    label: copy.oakRoom,
    description: copy.oakSeats,
    points: [
      [0, 0],
      [4.6, 0],
      [4.6, 3.2],
      [0, 3.2],
    ],
  },
  {
    id: 'birch',
    label: copy.birchRoom,
    description: copy.birchUntil,
    state: 'busy',
    points: [
      [4.6, 0],
      [9.6, 0],
      [9.6, 3.2],
      [4.6, 3.2],
    ],
  },
  {
    id: 'desks',
    label: copy.desks,
    description: copy.desksFree,
    points: [
      [0, 3.2],
      [9.6, 3.2],
      [9.6, 5],
      [6, 5],
      [6, 7.6],
      [0, 7.6],
    ],
  },
  {
    id: 'phone',
    label: copy.phoneRoom,
    state: 'closed',
    points: [
      [6, 5],
      [9.6, 5],
      [9.6, 7.6],
      [6, 7.6],
    ],
  },
]

const officeDoors: FloorDoor[] = [
  { from: [3.9, 3.2], to: [2.9, 3.2], swing: 'right' },
  { from: [5.3, 3.2], to: [6.3, 3.2], swing: 'left' },
  { from: [6.4, 5], to: [7.3, 5], swing: 'left' },
  { from: [9.6, 4.6], to: [9.6, 3.6], swing: 'left' },
]

const officeWindows: FloorOpening[] = [
  { from: [0.8, 0], to: [3.8, 0] },
  { from: [5.5, 0], to: [8.7, 0] },
  { from: [0, 4.2], to: [0, 6.8] },
  { from: [1.4, 7.6], to: [4.6, 7.6] },
]
