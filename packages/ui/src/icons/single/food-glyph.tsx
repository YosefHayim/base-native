// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { type DrawnIconProps, line } from '../icon-shapes'
import { DrawnIcon } from '../drawn-icon'

export const foodShapes = [
  line('M5.25 3.5v4.25a3.5 3.5 0 0 0 7 0V3.5M8.75 3.5v17M18.75 20.5v-17C17 4.7 16 7.5 16 12a1.5 1.5 0 0 0 1.5 1.5h1.25'),
]

export function FoodIcon(props: DrawnIconProps) {
  return <DrawnIcon {...props} shapes={foodShapes} />
}
