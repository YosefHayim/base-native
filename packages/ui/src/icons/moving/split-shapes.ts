import { straightLines } from '../icon-shapes'

// The still download is one line. Here it is in two, so the arrow can fall into
// the tray. A test keeps them equal to the still icon.
export const downloadArrowShapes = [
  straightLines(
    [
      [12, 4],
      [12, 15.5],
    ],
    [
      [7.5, 11],
      [12, 15.5],
      [16.5, 11],
    ],
  ),
]
export const downloadTrayShapes = [
  straightLines([
    [4.5, 20],
    [19.5, 20],
  ]),
]
