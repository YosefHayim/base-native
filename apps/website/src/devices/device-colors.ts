import { Platform } from 'react-native'

// The light of the stage falls from above. Of every part of the metal there is
// the color on the upper side, on the long sides and on the lower side.
export const lightMetalColors = {
  // Titanium, a little warm.
  titaniumLineTop: '#aca69c',
  titaniumLineSide: '#7d7870',
  titaniumLineBottom: '#4d4a45',
  titaniumEdgeTop: '#ffffff',
  titaniumEdgeSide: '#e4dfd6',
  titaniumEdgeBottom: '#746e65',
  titaniumFaceTop: '#d9d3c9',
  titaniumFaceSide: '#bfb9ae',
  titaniumFaceBottom: '#8f897e',
  titaniumTurnTop: '#a19b91',
  titaniumTurnSide: '#959084',
  titaniumTurnBottom: '#b3ada2',
  titaniumStepTop: '#45423d',
  titaniumStepSide: '#5a564f',
  titaniumStepBottom: '#7b766c',
  titaniumAntenna: '#8f897f',

  // Dark aluminium, a little cold.
  aluminiumLineTop: '#8a9098',
  aluminiumLineSide: '#4c5158',
  aluminiumLineBottom: '#2a2d32',
  aluminiumEdgeTop: '#eef2f7',
  aluminiumEdgeSide: '#a9b0b9',
  aluminiumEdgeBottom: '#474c54',
  aluminiumFaceTop: '#989fa9',
  aluminiumFaceSide: '#787f89',
  aluminiumFaceBottom: '#545a63',
  aluminiumTurnTop: '#5f656e',
  aluminiumTurnSide: '#565c65',
  aluminiumTurnBottom: '#878e98',
  aluminiumStepTop: '#24272b',
  aluminiumStepSide: '#32363c',
  aluminiumStepBottom: '#4d525a',
  aluminiumAntenna: '#4f555d',

  // Light aluminium, for the tablet.
  silverLineTop: '#a9adb3',
  silverLineSide: '#7c8087',
  silverLineBottom: '#54575d',
  silverEdgeTop: '#ffffff',
  silverEdgeSide: '#eceef1',
  silverEdgeBottom: '#7b7f86',
  silverFaceTop: '#dcdfe3',
  silverFaceSide: '#c3c6cb',
  silverFaceBottom: '#969aa1',
  silverTurnTop: '#a3a7ad',
  silverTurnSide: '#94989f',
  silverTurnBottom: '#b7bbc1',
  silverStepTop: '#44474c',
  silverStepSide: '#5a5d63',
  silverStepBottom: '#7b7f86',
  silverAntenna: '#94989f',

  glassEdgeTop: '#55585f',
  glassEdgeSide: '#25272b',
  glassEdgeBottom: '#17181b',
  reflection: 'rgba(255, 255, 255, 0.1)',

  contactShade: 'rgba(14, 16, 26, 0.86)',
  nearShade: 'rgba(20, 24, 38, 0.52)',
  farShade: 'rgba(28, 34, 56, 0.42)',

  windowTop: '#e6e7eb',
  windowBar: '#fbfbfc',
  windowField: '#eeeff2',
  windowLine: 'rgba(18, 20, 32, 0.1)',
  windowEdge: 'rgba(18, 20, 32, 0.16)',
  windowRim: 'rgba(255, 255, 255, 0.95)',
  windowInside: 'rgba(255, 255, 255, 0.4)',
  windowFoot: 'rgba(255, 255, 255, 0.4)',
  windowSign: '#5d6069',
  windowQuietSign: '#b4b7be',
}

type MetalColorName = keyof typeof lightMetalColors

// In the dark room the same devices stand in less light: the metal is deeper,
// and only its upper edge is bright.
export const darkMetalColors: typeof lightMetalColors = {
  titaniumLineTop: '#8e8980',
  titaniumLineSide: '#4b4843',
  titaniumLineBottom: '#24221f',
  titaniumEdgeTop: '#fbf6ec',
  titaniumEdgeSide: '#b1ab9f',
  titaniumEdgeBottom: '#5a564e',
  titaniumFaceTop: '#a09a8e',
  titaniumFaceSide: '#857f74',
  titaniumFaceBottom: '#666159',
  titaniumTurnTop: '#6b665d',
  titaniumTurnSide: '#5f5b53',
  titaniumTurnBottom: '#7c766b',
  titaniumStepTop: '#262421',
  titaniumStepSide: '#33302c',
  titaniumStepBottom: '#45413b',
  titaniumAntenna: '#575249',

  aluminiumLineTop: '#747b85',
  aluminiumLineSide: '#3d4249',
  aluminiumLineBottom: '#1f2226',
  aluminiumEdgeTop: '#dfe6ef',
  aluminiumEdgeSide: '#858d98',
  aluminiumEdgeBottom: '#434951',
  aluminiumFaceTop: '#6f7681',
  aluminiumFaceSide: '#565d67',
  aluminiumFaceBottom: '#40464e',
  aluminiumTurnTop: '#454b53',
  aluminiumTurnSide: '#3c4149',
  aluminiumTurnBottom: '#5a616b',
  aluminiumStepTop: '#191b1f',
  aluminiumStepSide: '#23262a',
  aluminiumStepBottom: '#33373d',
  aluminiumAntenna: '#343940',

  silverLineTop: '#868a91',
  silverLineSide: '#484b51',
  silverLineBottom: '#24262a',
  silverEdgeTop: '#f4f6fa',
  silverEdgeSide: '#a8acb3',
  silverEdgeBottom: '#565a61',
  silverFaceTop: '#9a9ea6',
  silverFaceSide: '#7e828a',
  silverFaceBottom: '#61656c',
  silverTurnTop: '#676b72',
  silverTurnSide: '#5b5f66',
  silverTurnBottom: '#777b83',
  silverStepTop: '#25272a',
  silverStepSide: '#313338',
  silverStepBottom: '#43464c',
  silverAntenna: '#53575e',

  glassEdgeTop: '#62656d',
  glassEdgeSide: '#2a2c31',
  glassEdgeBottom: '#1a1b1f',
  reflection: 'rgba(255, 255, 255, 0.045)',

  contactShade: 'rgba(0, 0, 0, 0.9)',
  nearShade: 'rgba(0, 0, 0, 0.62)',
  farShade: 'rgba(0, 0, 0, 0.66)',

  windowTop: '#1a1b1f',
  windowBar: '#26272c',
  windowField: '#18191d',
  windowLine: 'rgba(0, 0, 0, 0.5)',
  windowEdge: '#3c3f45',
  windowRim: '#dfe2e8',
  windowInside: '#6d7179',
  windowFoot: '#4a4d54',
  windowSign: '#b9bcc6',
  windowQuietSign: '#5b5e67',
}

export function readMetalColor(colorName: MetalColorName): string {
  if (Platform.OS == 'web') {
    return `var(--docs-${colorName})`
  }

  return lightMetalColors[colorName]
}

interface MetalPart {
  // How wide this part of the rim is, on a phone of its usual size.
  width: number
  top: string
  side: string
  bottom: string
}

// A rounded rim, seen from the front, from the outside to the screen.
export interface DeviceMetal {
  // Where the metal turns away.
  line: MetalPart
  // What catches the light.
  edge: MetalPart
  face: MetalPart
  // Where it goes down again, to the glass.
  turn: MetalPart
  step: MetalPart
  glass: MetalPart
  antenna: string
}

const glassEdge: MetalPart = {
  width: 0.5,
  top: readMetalColor('glassEdgeTop'),
  side: readMetalColor('glassEdgeSide'),
  bottom: readMetalColor('glassEdgeBottom'),
}

type MetalName = 'titanium' | 'aluminium' | 'silver'

function createMetal(metalName: MetalName): DeviceMetal {
  function createPart(
    partName: 'Line' | 'Edge' | 'Face' | 'Turn' | 'Step',
    width: number,
  ): MetalPart {
    return {
      width,
      top: readMetalColor(`${metalName}${partName}Top`),
      side: readMetalColor(`${metalName}${partName}Side`),
      bottom: readMetalColor(`${metalName}${partName}Bottom`),
    }
  }

  return {
    line: createPart('Line', 0.5),
    edge: createPart('Edge', 0.75),
    face: createPart('Face', 1.25),
    turn: createPart('Turn', 1),
    step: createPart('Step', 0.5),
    glass: glassEdge,
    antenna: readMetalColor(`${metalName}Antenna`),
  }
}

export const titanium = createMetal('titanium')
export const aluminium = createMetal('aluminium')
export const silver = createMetal('silver')
