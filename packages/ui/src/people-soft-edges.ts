import {
  type CoverStyle,
  drawStrands,
  type HairStyle,
} from './people-soft-hair'

const EDGE_THICKNESS = 1.5

// The thin line of light where hair turns towards the window. Each follows the
// outer left edge of the hair exactly, or it would look like a second outline.
export const HAIR_EDGES: Record<HairStyle, string> = {
  waves: drawStrands(
    [
      [62, 82, 65, 53, 84, 35, 107, 35],
      [54, 153, 48, 141, 51, 130, 60, 118],
    ],
    EDGE_THICKNESS,
  ),
  long: drawStrands([[67, 92, 69, 56, 89, 34, 120, 36]], EDGE_THICKNESS),
  bob: drawStrands([[65, 94, 66, 58, 86, 34, 120, 34]], EDGE_THICKNESS),
  bun: drawStrands(
    [
      [72, 90, 71, 58, 90, 38, 120, 38],
      [99, 37, 99, 28, 107, 21, 120, 21],
    ],
    EDGE_THICKNESS,
  ),
  curls: drawStrands(
    [
      [82, 42, 88, 30, 104, 24, 120, 30],
      [64, 72, 60, 58, 68, 44, 82, 42],
      [58, 110, 50, 98, 52, 82, 64, 72],
      [60, 148, 50, 140, 48, 122, 58, 110],
    ],
    EDGE_THICKNESS,
  ),
  afro: drawStrands(
    [
      [100, 25, 104, 20, 113, 18, 120, 22],
      [81, 35, 83, 28, 91, 23, 100, 25],
      [67, 53, 66, 45, 72, 37, 81, 35],
      [59, 75, 56, 67, 59, 58, 67, 53],
      [58, 98, 53, 92, 53, 82, 59, 75],
    ],
    EDGE_THICKNESS,
  ),
  sideParting: drawStrands(
    [
      [71, 88, 69, 63, 78, 45, 98, 39],
      [98, 39, 104, 36, 111, 33.5, 120, 33],
    ],
    EDGE_THICKNESS,
  ),
  crop: drawStrands([[72, 88, 72, 58, 91, 40, 120, 40]], EDGE_THICKNESS),
  shortCurls: drawStrands(
    [
      [95, 35, 100, 27, 112, 25, 120, 31],
      [77, 52, 76, 42, 84, 34, 95, 35],
      [71, 78, 66, 70, 68, 57, 77, 52],
    ],
    EDGE_THICKNESS,
  ),
  quiff: drawStrands(
    [
      [72, 89, 71, 72, 75, 55, 84, 45],
      [84, 45, 90, 32, 106, 24, 124, 28],
    ],
    EDGE_THICKNESS,
  ),
  thinning: drawStrands([[69.5, 94, 69.5, 81, 76, 69, 86, 62]], EDGE_THICKNESS),
  bald: '',
}

export const COVER_EDGES: Record<Exclude<CoverStyle, 'none'>, string> = {
  hijab: drawStrands([[66, 98, 66, 58, 86, 31, 120, 31]], EDGE_THICKNESS),
  turban: drawStrands([[65, 62, 65, 36, 92, 20, 120, 24]], EDGE_THICKNESS),
  kippah: drawStrands([[87, 56, 90, 42, 104, 35.5, 120, 35.5]], EDGE_THICKNESS),
  cap: drawStrands([[71, 80, 67, 48, 90, 28, 120, 28]], EDGE_THICKNESS),
  beanie: drawStrands(
    [
      [72, 64, 74, 38, 94, 25, 120, 25],
      [69, 74, 69, 68, 73, 65, 78, 64],
    ],
    EDGE_THICKNESS,
  ),
}
