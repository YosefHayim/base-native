// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { DrawnIcon, type DrawnIconProps } from '../drawn-icon'
import { line } from '../icon-shapes'

export const coffeeShapes = [
  line('M4.25 9h11.5v6.5a4 4 0 0 1-4 4h-3.5a4 4 0 0 1-4-4zM15.75 10.5H17A2.75 2.75 0 0 1 17 16h-1.25M8 3.75V6M12 3.75V6'),
]

export function CoffeeIcon(props: DrawnIconProps) {
  return <DrawnIcon {...props} shapes={coffeeShapes} />
}
