import { design } from 'base-native/design'
import { SectionHeader } from 'base-native/section-header'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/section-header.json'
import { docsColors } from '@/docs/docs-colors'

export function SectionHeaderShowcase() {
  const [shiftCount, setShiftCount] = useState(2)
  const shownShifts = copy.showcaseShifts.slice(0, shiftCount)

  function addShift() {
    const nextCount = Math.min(shiftCount + 1, copy.showcaseShifts.length)

    setShiftCount(nextCount)
  }

  function removeShift() {
    const nextCount = Math.max(shiftCount - 1, 0)

    setShiftCount(nextCount)
  }

  return (
    <View style={looks.panel}>
      <SectionHeader
        actions={[
          {
            id: 'remove',
            label: copy.showcaseRemove,
            onPress: removeShift,
            variant: 'outline',
          },
          {
            id: 'add',
            label: copy.showcaseAdd,
            onPress: addShift,
            variant: 'primary',
          },
        ]}
        entrance="none"
        layout="buttons"
        requiredMark={null}
        search={null}
        description={copy.showcaseSupporting}
        tabs={null}
        title={copy.showcaseTitle}
      />

      {shownShifts.map(showShift)}
    </View>
  )
}

function showShift(shift: { time: string; person: string }) {
  return (
    <View key={shift.time} style={looks.shift}>
      <Text style={looks.time}>{shift.time}</Text>
      <Text style={looks.person}>{shift.person}</Text>
    </View>
  )
}

const looks = StyleSheet.create({
  panel: {
    width: '100%',
    gap: 16,
    padding: 24,
    borderWidth: 1,
    borderColor: docsColors.hairline,
    borderRadius: 24,
    borderCurve: 'continuous',
    backgroundColor: design.background,
    boxShadow: docsColors.sheetShadow,
  },
  shift: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 16,
  },
  time: {
    color: design.mutedForeground,
    fontSize: 14,
  },
  person: {
    flexShrink: 1,
    color: design.foreground,
    fontSize: 14,
    fontWeight: '500',
  },
})
