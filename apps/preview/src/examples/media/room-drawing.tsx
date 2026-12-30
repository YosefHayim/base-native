import { StyleSheet, View } from 'react-native'
import Svg, { Circle, Path, Rect } from 'react-native-svg'

interface RoomDrawingProps {
  wall: 'bare' | 'painted'
}

export function RoomDrawing({ wall }: RoomDrawingProps) {
  const wallColor = pickWallColor(wall)

  return (
    <View style={styles.frame}>
      <Svg height="100%" viewBox="0 0 400 250" width="100%">
        <Rect fill={wallColor} height={190} width={400} />
        {wall == 'bare' && <PlasterPatches />}
        {wall == 'painted' && <Pictures />}

        <Rect fill={FLOOR} height={60} width={400} y={190} />
        <Rect fill={SKIRTING} height={8} width={400} y={184} />

        <Window />
        <Lamp />
        <Sofa />
      </Svg>
    </View>
  )
}

function PlasterPatches() {
  return (
    <Path
      d="M176 40 q18 -14 34 2 q12 18 -8 26 q-28 8 -26 -28 Z M300 104 q26 -10 36 8 q4 18 -18 18 q-28 0 -18 -26 Z M120 128 q14 -6 20 6 q0 12 -14 10 q-12 -4 -6 -16 Z"
      fill={PLASTER}
    />
  )
}

function Pictures() {
  return (
    <>
      <Rect fill={PAPER} height={54} rx={2} width={42} x={184} y={34} />
      <Path d="M190 80 L202 58 L210 70 L215 62 L220 80 Z" fill={LEAF} />
      <Circle cx={212} cy={48} fill={SUN} r={5} />
      <Rect fill={PAPER} height={40} rx={2} width={32} x={238} y={48} />
      <Circle cx={254} cy={68} fill={SUN} r={9} />
    </>
  )
}

function Window() {
  return (
    <>
      <Rect fill={PAPER} height={104} rx={3} width={84} x={36} y={30} />
      <Rect fill={SKY} height={92} width={34} x={42} y={36} />
      <Rect fill={SKY} height={92} width={34} x={80} y={36} />
      <Rect fill={SKIRTING} height={6} rx={2} width={96} x={30} y={134} />
    </>
  )
}

function Lamp() {
  return (
    <>
      <Rect fill={WOOD} height={104} width={4} x={345} y={96} />
      <Rect fill={WOOD} height={5} rx={2} width={34} x={330} y={198} />
      <Path d="M328 96 L336 64 H358 L366 96 Z" fill={SUN} />
    </>
  )
}

function Sofa() {
  return (
    <>
      <Rect fill={SOFA_SHADE} height={58} rx={12} width={176} x={134} y={126} />
      <Rect fill={SOFA} height={34} rx={8} width={78} x={144} y={154} />
      <Rect fill={SOFA} height={34} rx={8} width={78} x={222} y={154} />
      <Rect fill={SOFA} height={52} rx={11} width={24} x={122} y={146} />
      <Rect fill={SOFA} height={52} rx={11} width={24} x={298} y={146} />
      <Rect fill={SOFA_SHADE} height={14} rx={4} width={164} x={140} y={186} />
      <Rect fill={WOOD} height={8} width={6} x={148} y={200} />
      <Rect fill={WOOD} height={8} width={6} x={290} y={200} />
      <Rect fill={SUN} height={26} rx={5} width={26} x={152} y={132} />
    </>
  )
}

const BARE_WALL = '#d9d2c5'
const PLASTER = '#efeae0'
const PAINTED_WALL = '#2f5d50'
const FLOOR = '#b98d62'
const SKIRTING = '#f4efe6'
const PAPER = '#fbf8f2'
const SKY = '#bfdcec'
const WOOD = '#5a3d28'
const LEAF = '#7fa48c'
const SUN = '#eab765'
const SOFA = '#d98e73'
const SOFA_SHADE = '#c0745a'

function pickWallColor(wall: RoomDrawingProps['wall']) {
  switch (wall) {
    case 'bare':
      return BARE_WALL

    case 'painted':
      return PAINTED_WALL
  }
}

const styles = StyleSheet.create({
  frame: {
    width: '100%',
    aspectRatio: 1.6,
  },
})
