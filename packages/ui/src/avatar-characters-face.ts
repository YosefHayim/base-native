// Nobody chose their drawing, so no eyes look tired and no mouth looks sad.
export const EYES = [
  { path: 'M37 57h.1M59 57h.1', thickness: 7.5, isClosed: false },
  {
    path: 'M32 59Q37 53 42 59M54 59Q59 53 64 59',
    thickness: 4.5,
    isClosed: true,
  },
  {
    path: 'M32 56Q37 61 42 56M54 56Q59 61 64 56',
    thickness: 4,
    isClosed: true,
  },
  { path: 'M37 55v4M55 58Q59 53 63 58', thickness: 4.5, isClosed: true },
  { path: 'M37 54v6M59 54v6', thickness: 6, isClosed: false },
  { path: 'M35 57h4M57 57h4', thickness: 7, isClosed: false },
  { path: 'M37 57h.1M59 57h.1', thickness: 10.5, isClosed: false },
  {
    path: 'M33 57a4 4 0 1 0 8 0a4 4 0 1 0-8 0M55 57a4 4 0 1 0 8 0a4 4 0 1 0-8 0',
    thickness: 4,
    isClosed: false,
  },
]

export const BROWS = [
  '',
  'M32 47H42M54 47H64',
  'M32 48L42 47M54 45Q59 41 64 45',
  'M32 48Q37 44 42 48M54 48Q59 44 64 48',
]

export const NOSES = ['', 'M49 58V66H45', 'M45 66Q49 69 53 65']

export const MOUTHS = [
  { path: 'M42 76H54', thickness: 4, isOpen: false, isFilled: false },
  { path: 'M40 74Q48 81 56 74', thickness: 4, isOpen: false, isFilled: false },
  { path: 'M41 77Q50 78 56 72', thickness: 4, isOpen: false, isFilled: false },
  {
    path: 'M37 73Q48 86 59 73',
    thickness: 4.5,
    isOpen: false,
    isFilled: false,
  },
  { path: 'M48 76h.1', thickness: 8, isOpen: true, isFilled: false },
  {
    path: 'M40 73H56Q55 82 48 82T40 73Z',
    thickness: 4,
    isOpen: true,
    isFilled: false,
  },
  // A grin that shows teeth.
  {
    path: 'M38 73H58Q56 82 48 82T38 73Z',
    thickness: 4,
    isOpen: true,
    isFilled: true,
  },
]

export const GLASSES = [
  { path: '', isDark: false },
  // Round.
  {
    path: 'M26 57a10 10 0 1 0 20 0a10 10 0 1 0-20 0M50 57a10 10 0 1 0 20 0a10 10 0 1 0-20 0M46 56h4',
    isDark: false,
  },
  // Square.
  {
    path: 'M31 49h10q5 0 5 5v6q0 5-5 5H31q-5 0-5-5v-6q0-5 5-5ZM55 49h10q5 0 5 5v6q0 5-5 5H55q-5 0-5-5v-6q0-5 5-5ZM46 55h4',
    isDark: false,
  },
  // Oval.
  {
    path: 'M26 57a10 7.5 0 1 0 20 0a10 7.5 0 1 0-20 0M50 57a10 7.5 0 1 0 20 0a10 7.5 0 1 0-20 0M46 56h4',
    isDark: false,
  },
  // Round sunglasses.
  {
    path: 'M28 57a8 8 0 1 0 16 0a8 8 0 1 0-16 0ZM52 57a8 8 0 1 0 16 0a8 8 0 1 0-16 0ZM44 55h8',
    isDark: true,
  },
  // Flat sunglasses.
  {
    path: 'M26 51H46V56Q46 65 36 65T26 56ZM50 51H70V56Q70 65 60 65T50 56ZM46 53h4',
    isDark: true,
  },
]

export const MOUSTACHE = 'M38 71Q43 65 48 69Q53 65 58 71'

// Leaves a clear patch around the mouth.
export const BEARD =
  'M22 64C22 86 33 96 48 96S74 86 74 64Q66 72 58 67Q48 63 38 67Q30 72 22 64Z'

export const FRECKLES = 'M28 69h.1M33 72h.1M63 72h.1M68 69h.1'

export const COLLARS = [
  '',
  'M4 97C10 87 26 85 34 86Q48 97 62 86C70 85 86 87 92 97Z',
  'M4 97C10 87 26 84 36 84L48 96L60 84C70 84 86 87 92 97Z',
  'M24 97V89Q48 96 72 89V97Z',
]
