// Hair, hats and head coverings. Drawn for a head 64 wide whose top middle is
// at 0 0, then fitted to each head.
interface Topper {
  // Behind the head.
  backPath: string
  // Over the head, in the hair color.
  hairPath: string
  strandPath: string
  strandThickness: number
  // Cloth and other things worn, never in the hair color.
  wornPath: string
  foldPath: string
  coversEars: boolean
  coversNeck: boolean
  framesFace: boolean
  backIsWorn: boolean
}

const BARE: Topper = {
  backPath: '',
  hairPath: '',
  strandPath: '',
  strandThickness: 0,
  wornPath: '',
  foldPath: '',
  coversEars: false,
  coversNeck: false,
  framesFace: false,
  backIsWorn: false,
}

const CROP = 'M-33 30C-35 2-25-3 0-3S35 2 33 30C27 16 15 12 0 12S-27 16-33 30Z'
const SWEEP =
  'M-33 34C-36 0-22-5 4-4C28-3 36 6 33 30C23 20 13 15 9 6C1 18-19 17-33 34Z'

export const TOPPERS: Topper[] = [
  BARE,
  { ...BARE, hairPath: CROP },
  { ...BARE, hairPath: SWEEP },
  // Bowl.
  {
    ...BARE,
    hairPath: 'M-34 36V20C-35-1-23-5 0-5S35-1 34 20V36H25V16H-25V36Z',
  },
  // Short curls.
  {
    ...BARE,
    hairPath:
      'M-32 22C-41 15-37 2-27 3C-27-7-14-11-8-5C-4-13 9-13 12-5C19-10 30-4 28 4C38 3 41 16 32 22C25 12 14 10 0 10S-25 12-32 22Z',
  },
  // Top bun.
  {
    ...BARE,
    hairPath:
      'M-11-3C-13-20 13-20 11-3C31-3 35 6 33 28C26 15 14 11 0 11S-26 15-33 28C-35 6-31-3-11-3Z',
  },
  // Two loose strands.
  {
    ...BARE,
    strandPath: 'M-2 1C-5-8 1-14 10-12M7 1C8-4 12-6 17-5',
    strandThickness: 4.5,
  },
  // Long straight hair.
  {
    ...BARE,
    backPath: 'M-39 80V28C-39 4-24-7 0-7S39 4 39 28V80Z',
    hairPath: SWEEP,
    coversEars: true,
  },
  // Bob.
  {
    ...BARE,
    backPath:
      'M-42 54C-40 14-28-7 0-7S40 14 42 54Q34 58 26 52H-26Q-34 58-42 54Z',
    hairPath: CROP,
    coversEars: true,
  },
  // Afro.
  {
    ...BARE,
    backPath:
      'M-36 44a12 12 0 0 1-6-22a12 12 0 0 1 7-18a13 13 0 0 1 19-10a19 19 0 0 1 32 0a13 13 0 0 1 19 10a12 12 0 0 1 7 18a12 12 0 0 1-6 22a9 9 0 0 1-14 5H-22a9 9 0 0 1-14-5Z',
    hairPath: CROP,
    coversEars: true,
  },
  // Locs.
  {
    ...BARE,
    hairPath: CROP,
    strandPath: 'M-31 8V56M-41 20V48M31 8V56M41 20V48M-18-3v8M0-6v11M18-3v8',
    strandThickness: 7.5,
    coversEars: true,
  },
  // Braids.
  {
    ...BARE,
    hairPath: CROP,
    strandPath:
      'M-34 24h.1M-37 36h.1M-37 48h.1M-37 60h.1M34 24h.1M37 36h.1M37 48h.1M37 60h.1',
    strandThickness: 12,
    coversEars: true,
  },
  // Side bun.
  {
    ...BARE,
    backPath: 'M10 2a13 13 0 1 1 26 0a13 13 0 1 1-26 0Z',
    hairPath: SWEEP,
  },
  // Curly fringe.
  {
    ...BARE,
    hairPath:
      'M-34 32C-42 18-36 4-24 4C-22-7-8-9-2-2C4-10 18-9 22 1C36-1 42 16 34 32C32 24 29 18 25 14C19 21 10 19 8 12C2 20-8 19-10 12C-16 21-24 19-26 14C-30 18-33 24-34 32Z',
  },
  // Ponytail.
  {
    ...BARE,
    backPath: 'M14 0C40-12 56 12 44 50C38 46 36 36 36 24Z',
    hairPath: CROP,
  },
  // Beanie.
  {
    ...BARE,
    wornPath:
      'M-32 14C-32-17 32-17 32 14ZM-34 10H34V18H-34ZM-6-8a6 6 0 1 1 12 0Z',
  },
  // Flat cap.
  { ...BARE, wornPath: 'M-31 14C-31-13 29-13 31 11H43V17H-31Z' },
  // Brim hat.
  {
    ...BARE,
    wornPath:
      'M-31 9V-4C-31-14-11-8 0-8S31-14 31-4V9H38Q43 13 38 17H-38Q-43 13-38 9Z',
  },
  // Bucket hat.
  { ...BARE, wornPath: 'M-27 7C-26-12 26-12 27 7L40 18H-40Z' },
  // Headscarf.
  {
    ...BARE,
    backPath: 'M-40 80V28C-40 4-22-8 0-8S40 4 40 28V80Z',
    wornPath:
      'M-37 80V26C-37 3-20-7 0-7S37 3 37 26V80H27V32C27 17 16 11 0 11S-27 17-27 32V80Z',
    foldPath: 'M-28 8C-14-1 8-1 22 5',
    coversEars: true,
    coversNeck: true,
    framesFace: true,
    backIsWorn: true,
  },
  // Turban.
  {
    ...BARE,
    wornPath:
      'M-34 20C-40 0-22-15 0-15S40 0 34 20C22 13 12 11 0 11S-22 13-34 20Z',
    foldPath: 'M-30 8C-16-2-4-7 12-9M30 8C18-1 6-1-5 5',
  },
  // Kippah over short hair.
  { ...BARE, hairPath: CROP, wornPath: 'M-19 3C-17-11 17-11 19 3Q0-2-19 3Z' },
  // Headphones.
  {
    ...BARE,
    hairPath: CROP,
    strandPath: 'M-37 38C-40-18 40-18 37 38',
    strandThickness: 5,
    wornPath:
      'M-43 36q0-7 6-7t6 7v14q0 7-6 7t-6-7ZM31 36q0-7 6-7t6 7v14q0 7-6 7t-6-7Z',
    coversEars: true,
  },
  // Hood.
  {
    ...BARE,
    backPath: 'M-48 80C-44 40-40-12 0-12S44 40 48 80Z',
    wornPath:
      'M-41 80V26C-41 1-22-9 0-9S41 1 41 26V80H30C36 60 33 12 0 12S-36 60-30 80Z',
    coversEars: true,
    coversNeck: true,
    framesFace: true,
    backIsWorn: true,
  },
]
