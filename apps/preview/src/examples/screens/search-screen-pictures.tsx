import { StyleSheet, Text, View } from 'react-native'
import Svg, { ClipPath, Defs, G, Path, Rect } from 'react-native-svg'
import { design } from 'touchmade/design'

interface PotteryPictureProps {
  form: string
  glaze: string
}

const SIDE = 48

// The body is fired clay, and the glaze runs down from the rim.
const glazes: Record<string, string> = {
  speckled: '#fcfaf5',
  cobalt: '#3f5f8f',
  sand: '#d9b98c',
  iron: '#9a4a32',
  moss: '#6f7f58',
}

const clay = '#b98a66'
const wall = '#dfd8cc'
const table = '#ccc2b3'
const shade = '#000000'

const bodies: Record<string, string> = {
  mug: 'M14 15 H31 V32 Q31 36 27 36 H18 Q14 36 14 32 Z',
  bowl: 'M9 19 H39 Q38 32 29 35 V37 H19 V35 Q10 32 9 19 Z',
  vase: 'M21 9 H27 V16 Q36 20 35 28 Q34 36 28 37 H20 Q14 36 13 28 Q12 20 21 16 Z',
}

// The wavy line where the glaze stopped.
const glazeEdge = 'M0 0 H48 V28 Q42 31 37 28.5 T27 29 T17 28 T7 29.5 L0 28 Z'

export function PotteryPicture({ form, glaze }: PotteryPictureProps) {
  const body = bodies[form] ?? ''
  const glazeColor = glazes[glaze] ?? clay
  const cutName = `pottery-${form}`

  return (
    <Svg height={SIDE} viewBox="0 0 48 48" width={SIDE}>
      <Defs>
        <ClipPath id={cutName}>
          <Path d={body} />
        </ClipPath>
      </Defs>
      <Rect fill={wall} height={48} width={48} />
      <Rect fill={table} height={14} width={48} y={34} />
      <Path
        d="M12 37 H34 Q40 37.5 34 39 H14 Q8 38 12 37 Z"
        fill={shade}
        fillOpacity={0.16}
      />
      {form == 'mug' && (
        <Path
          d="M31 19 H34 Q38 19 38 24 Q38 30 31 31"
          fill="none"
          stroke={glazeColor}
          strokeWidth={2.8}
        />
      )}
      <G clipPath={`url(#${cutName})`}>
        <Rect fill={clay} height={48} width={48} />
        <Path d={glazeEdge} fill={glazeColor} />
        <Rect fill={shade} fillOpacity={0.06} height={48} width={24} x={29} />
      </G>
    </Svg>
  )
}

interface ClassDayProps {
  day: string
  month: string
}

export function ClassDay({ day, month }: ClassDayProps) {
  return (
    <View style={styles.day}>
      <Text style={styles.month}>{month}</Text>
      <Text style={styles.dayNumber}>{day}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  day: {
    width: SIDE,
    height: SIDE,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: design.radiusLarge,
    backgroundColor: design.secondary,
  },
  month: {
    color: design.mutedForeground,
    fontSize: 11,
    fontWeight: '600',
    lineHeight: 13,
  },
  dayNumber: {
    color: design.foreground,
    fontSize: 18,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
    lineHeight: 21,
  },
})
