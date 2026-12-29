import { FloorPlan } from 'touchmade/floor-plan'
import { Slider } from 'touchmade/slider'

import copy from '@/copy/floor-plan.json'

import {
  changesSetting,
  createPlayground,
} from '@/docs/playground-section/playground'

const planWidth = { width: 300, maxWidth: '100%' } as const

export const floorPlanPlayground = createPlayground({
  control: FloorPlan,
  apiRows: copy.api,
  otherKitParts: [Slider],
  importsByPath: {
    'touchmade/floor-plan': { FloorPlan },
  },
  start: (
    <FloorPlan
      doors={[
        { from: [5, 0.8], to: [5, 1.8], swing: 'none' },
        { from: [5, 5.1], to: [5, 4.2], swing: 'right' },
      ]}
      items={[
        {
          id: 'table',
          label: '1',
          shape: 'long',
          center: [2.5, 3.4],
          width: 2,
          height: 1,
          seats: 4,
        },
      ]}
      onSelectedChange={changesSetting('selected')}
      onValueChange={changesSetting('value')}
      rooms={[
        {
          id: 'living',
          label: copy.livingRoom,
          description: '21.5°',
          lamp: [2.5, 2],
          points: [
            [0, 0],
            [5, 0],
            [5, 5.4],
            [0, 5.4],
          ],
        },
        {
          id: 'kitchen',
          label: copy.kitchen,
          points: [
            [5, 0],
            [8, 0],
            [8, 2.7],
            [5, 2.7],
          ],
        },
        {
          id: 'bath',
          label: copy.bath,
          points: [
            [5, 2.7],
            [8, 2.7],
            [8, 5.4],
            [5, 5.4],
          ],
        },
      ]}
      selected="living"
      style={planWidth}
      switchable
      value={{ living: 0.8 }}
      windows={[{ from: [1.2, 0], to: [3.8, 0] }]}
    />
  ),
  leavesOut: ['defaultValue', 'defaultSelected'],
  dataTypes: {
    rooms: 'FloorRoom[]',
    doors: 'FloorDoor[]',
    windows: 'FloorOpening[]',
    items: 'FloorItem[]',
    value: 'FloorLights',
    selected: 'string | null',
  },
})
