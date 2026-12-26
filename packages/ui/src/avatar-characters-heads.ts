// Head shapes rise from below the drawing, which is 96 by 96.
// The shade is the side of the head turned away from the light.
export const HEADS = [
  {
    halfWidth: 32,
    top: 24,
    path: 'M16 100V56C16 36 30 24 48 24S80 36 80 56V100Z',
    shadePath: 'M48 24C66 24 80 36 80 56V100H68V56C68 40 61 29 48 24Z',
  },
  {
    halfWidth: 27,
    top: 19,
    path: 'M21 100V44C21 29 33 19 48 19S75 29 75 44V100Z',
    shadePath: 'M48 19C63 19 75 29 75 44V100H64V44C64 33 58 23 48 19Z',
  },
  {
    halfWidth: 35,
    top: 28,
    path: 'M13 100V54C13 36 26 28 48 28S83 36 83 54V100Z',
    shadePath: 'M48 28C70 28 83 36 83 54V100H71V54C71 40 62 31 48 28Z',
  },
  {
    halfWidth: 30,
    top: 23,
    path: 'M18 100V39C18 29 25 23 36 23H60C71 23 78 29 78 39V100Z',
    shadePath: 'M60 23C71 23 78 29 78 39V100H67V39C67 32 65 26 60 23Z',
  },
  {
    halfWidth: 33,
    top: 22,
    path: 'M15 100V48C15 30 28 22 48 22S81 30 81 48V100Z',
    shadePath: 'M48 22C68 22 81 30 81 48V100H69V48C69 34 62 26 48 22Z',
  },
  {
    halfWidth: 29,
    top: 22,
    path: 'M13 100C13 76 19 66 19 52C19 32 31 22 48 22S77 32 77 52C77 66 83 76 83 100Z',
    shadePath:
      'M48 22C65 22 77 32 77 52C77 66 83 76 83 100H71C71 76 66 66 66 52C66 36 60 27 48 22Z',
  },
  {
    halfWidth: 31,
    top: 20,
    path: 'M17 100V51C17 34 31 20 48 20S79 34 79 51V100Z',
    shadePath: 'M48 20C65 20 79 34 79 51V100H68V51C68 37 60 25 48 20Z',
  },
  {
    halfWidth: 33,
    top: 26,
    path: 'M15 100V38Q15 26 27 26H69Q81 26 81 38V100Z',
    shadePath: 'M69 26Q81 26 81 38V100H69V38Q69 30 63 26Z',
  },
]
