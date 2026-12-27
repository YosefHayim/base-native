import { design } from 'base-native/design'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/reorder-list.json'

interface SampleRowProps {
  label: string | undefined
  lifted?: boolean
}

// A still picture: one row carried over the gap the others left for it.
export function ReorderListSample() {
  const [firstLabel, carriedLabel, lastLabel] = copy.sampleLabels

  return (
    <View style={looks.list}>
      <SampleRow label={firstLabel} />

      <View style={looks.gap}>
        <View style={looks.carried}>
          <SampleRow label={carriedLabel} lifted />
        </View>
      </View>

      <SampleRow label={lastLabel} />
    </View>
  )
}

function SampleRow({ label, lifted = false }: SampleRowProps) {
  const dotLooks = [looks.dot, lifted && looks.liftedDot]

  return (
    <View style={[looks.row, lifted && looks.liftedRow]}>
      <Text numberOfLines={1} style={looks.label}>
        {label}
      </Text>

      <View style={looks.dots}>
        <View style={dotLooks} />
        <View style={dotLooks} />
        <View style={dotLooks} />
        <View style={dotLooks} />
        <View style={dotLooks} />
        <View style={dotLooks} />
      </View>
    </View>
  )
}

const looks = StyleSheet.create({
  list: {
    width: 200,
    alignSelf: 'center',
    gap: 6,
  },
  gap: {
    zIndex: 1,
    height: 42,
    borderRadius: 12,
    borderCurve: 'continuous',
    backgroundColor: design.secondary,
  },
  carried: {
    transform: [{ translateX: 8 }, { translateY: -11 }],
  },
  row: {
    height: 42,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: design.border,
    borderRadius: 12,
    borderCurve: 'continuous',
    backgroundColor: design.background,
  },
  liftedRow: {
    borderColor: design.switchTrack,
    boxShadow: design.panelShadow,
  },
  label: {
    flex: 1,
    color: design.foreground,
    fontSize: 14,
    fontWeight: '500',
    letterSpacing: -0.2,
  },
  dots: {
    width: 9,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 3,
  },
  dot: {
    width: 3,
    height: 3,
    borderRadius: 2,
    backgroundColor: design.mutedForeground,
  },
  liftedDot: {
    backgroundColor: design.primaryInk,
  },
})
