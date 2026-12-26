// The land of each place, far to near, on the 96 by 96 square. The paths run
// past the edges so that the circle never shows a gap.
export interface WorldLand {
  far: string
  middle: string
  near: string
  detail: string
  detailPaint: 'light' | 'ink'
  detailOpacity: number
  isWater?: boolean
  isOnlyAtNight?: boolean
}

const hills: WorldLand[] = [
  {
    far: 'M0 56C14 40 30 40 44 52C58 38 78 36 96 50V96H0Z',
    middle: 'M0 62C20 50 42 56 60 68C72 58 86 56 96 60V96H0Z',
    near: 'M0 80C24 68 52 72 96 88V96H0Z',
    detail: 'M70 30a13 14 0 1 1 -.1 0ZM68 52h4v14h-4Z',
    detailPaint: 'ink',
    detailOpacity: 0.75,
  },
  {
    far: 'M0 46C18 34 40 46 52 56C68 44 84 46 96 52V96H0Z',
    middle: 'M0 70C16 66 34 52 54 54C72 56 84 68 96 70V96H0Z',
    near: 'M0 78C30 92 62 70 96 74V96H0Z',
    detail: '',
    detailPaint: 'light',
    detailOpacity: 0.95,
  },
]

const peaks: WorldLand[] = [
  {
    far: 'M0 62L18 40L32 54L60 26L96 64V96H0Z',
    middle: 'M0 66L24 48L50 74L74 54L96 68V96H0Z',
    near: 'M0 82L30 74L58 84L96 76V96H0Z',
    detail: 'M60 26L71 37.6L65 36L61 41L56 35L50 36Z',
    detailPaint: 'light',
    detailOpacity: 0.95,
  },
  {
    far: 'M0 50L26 30L52 58L72 42L96 60V96H0Z',
    middle: 'M0 74L14 62L28 72L56 48L96 80V96H0Z',
    near: 'M0 80C28 74 60 92 96 82V96H0Z',
    detail: 'M26 30L36 40.7L30 39L26 44L22 38L16 37.7Z',
    detailPaint: 'light',
    detailOpacity: 0.95,
  },
]

const sea: WorldLand[] = [
  {
    far: 'M50 58C62 46 74 44 96 46V58Z',
    middle: 'M0 57H96V96H0Z',
    near: 'M0 74C14 72 28 78 34 96H0Z',
    detail: 'M33 68V30L14 68ZM38 68V40L53 68ZM14 72H56L48 80H22Z',
    detailPaint: 'light',
    detailOpacity: 0.95,
    isWater: true,
  },
  {
    far: 'M0 56V48C12 40 26 46 34 56Z',
    middle: 'M0 55H96V96H0Z',
    near: 'M96 68C76 72 62 80 56 96H96Z',
    detail: 'M68 74L72 38H82L86 74ZM70 34H84L77 26Z',
    detailPaint: 'light',
    detailOpacity: 0.95,
    isWater: true,
  },
]

const dunes: WorldLand[] = [
  {
    far: 'M0 58C20 58 34 42 48 42C62 44 76 58 96 56V96H0Z',
    middle: 'M0 70C16 68 40 54 62 52C74 62 86 68 96 68V96H0Z',
    near: 'M0 74C26 74 52 90 96 82V96H0Z',
    detail: 'M62 52C74 62 86 68 96 68V77C82 74 68 66 62 52Z',
    detailPaint: 'ink',
    detailOpacity: 0.2,
  },
  {
    far: 'M0 50C14 46 24 46 34 50C54 60 70 44 96 42V96H0Z',
    middle: 'M0 62C8 58 20 54 30 54C50 62 70 72 96 68V96H0Z',
    near: 'M0 88C34 90 62 70 96 76V96H0Z',
    detail: 'M30 54C50 62 70 72 96 68V77C68 80 40 68 30 54Z',
    detailPaint: 'ink',
    detailOpacity: 0.2,
  },
]

const city: WorldLand[] = [
  {
    far: 'M0 60H8V38H30V60H38V26L49 16L60 26V60H68V34H90V60H96V96H0Z',
    middle: 'M0 70H16V50H42V72H56V56H82V70H96V96H0Z',
    near: 'M0 80C30 75 66 75 96 80V96H0Z',
    detail: 'M24 57h10v10H24ZM64 63h10v10H64Z',
    detailPaint: 'light',
    detailOpacity: 0.95,
    isOnlyAtNight: true,
  },
  {
    far: 'M0 48H20V60H28V30H50V60H58V42L70 32L82 42V60H96V96H0Z',
    middle: 'M0 60H24V72H38V52H64V72H74V62H96V96H0Z',
    near: 'M0 80C30 75 66 75 96 80V96H0Z',
    detail: 'M46 59h10v10H46ZM8 66h10v10H8Z',
    detailPaint: 'light',
    detailOpacity: 0.95,
    isOnlyAtNight: true,
  },
]

const forest: WorldLand[] = [
  {
    far: 'M0 58C24 44 60 60 96 46V96H0Z',
    middle: 'M0 96V72H5L22 28L39 72L51 46L62 72L76 22L93 72H96V96Z',
    near: 'M0 82C30 72 62 76 96 84V96H0Z',
    detail: '',
    detailPaint: 'light',
    detailOpacity: 0.95,
  },
  {
    far: 'M0 46C36 60 70 42 96 56V96H0Z',
    middle: 'M0 96V72H3L18 34L32 70L46 20L63 72L78 38L93 72H96V96Z',
    near: 'M0 86C34 82 60 70 96 76V96H0Z',
    detail: '',
    detailPaint: 'light',
    detailOpacity: 0.95,
  },
]

export const WORLD_PLACES = [hills, peaks, sea, dunes, city, forest]
