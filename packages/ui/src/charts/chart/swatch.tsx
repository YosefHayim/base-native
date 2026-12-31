import { StyleSheet, View } from 'react-native'
import { useDesign } from '../design/design-provider'
import {
  readSeriesColor,
  readSeriesForm,
  type SeriesForm,
  SOFT_STRENGTH,
} from './chart-series-look'

interface ChartSwatchProps {
  seriesIndex: number
  // The color that the app gave this series.
  color?: string | undefined
  // A chart of lines shows a piece of the line instead of a square.
  isLine?: boolean
}

interface SwatchPartProps {
  form: SeriesForm
  color: string
}

interface LinePiece {
  name: string
  width: number
}

// A piece of the line of every form, as long as the others.
const LINE_PIECES: Record<SeriesForm, readonly LinePiece[]> = {
  solid: [{ name: 'line', width: 27 }],
  hollow: [
    { name: 'first dash', width: 7 },
    { name: 'second dash', width: 7 },
    { name: 'third dash', width: 7 },
  ],
  soft: [
    { name: 'first dot', width: 2 },
    { name: 'second dot', width: 2 },
    { name: 'third dot', width: 2 },
    { name: 'fourth dot', width: 2 },
    { name: 'fifth dot', width: 2 },
    { name: 'sixth dot', width: 2 },
  ],
  striped: [
    { name: 'first dash', width: 11 },
    { name: 'dot', width: 2 },
    { name: 'second dash', width: 8 },
  ],
}

// The small mark that says which series a name belongs to.
export function ChartSwatch({
  seriesIndex,
  color,
  isLine = false,
}: ChartSwatchProps) {
  const design = useDesign()
  const form = readSeriesForm(seriesIndex)
  const seriesColor = readSeriesColor(seriesIndex, design, color)

  if (isLine) {
    return <SwatchLine color={seriesColor} form={form} />
  }

  return <SwatchSquare color={seriesColor} form={form} />
}

function SwatchLine({ form, color }: SwatchPartProps) {
  return (
    <View style={styles.line}>
      {LINE_PIECES[form].map(function showPiece({ name, width }) {
        const piece = { width, backgroundColor: color }

        return <View key={name} style={[styles.piece, piece]} />
      })}
    </View>
  )
}

function SwatchSquare({ form, color }: SwatchPartProps) {
  const design = useDesign()
  const inside = { backgroundColor: color }
  const outline = { backgroundColor: design.background, borderColor: color }

  if (form == 'solid') {
    return <View style={[styles.square, inside]} />
  }

  return (
    <View style={[styles.square, styles.outlined, outline]}>
      {form == 'soft' && <View style={[styles.soft, inside]} />}
      {form == 'striped' && <View style={[styles.stripe, inside]} />}
    </View>
  )
}

const styles = StyleSheet.create({
  square: {
    width: 10,
    height: 10,
  },
  outlined: {
    justifyContent: 'center',
    borderWidth: 2,
  },
  soft: {
    flex: 1,
    opacity: SOFT_STRENGTH,
  },
  stripe: {
    height: 2,
  },
  line: {
    flexDirection: 'row',
    gap: 3,
  },
  piece: {
    height: 2,
    borderRadius: 1,
  },
})
