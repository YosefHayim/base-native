import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'

import copy from '@/copy/why.json'
import { docsColors } from '@/docs/theme/docs-colors'

const words = copy.parts

// One sign up, asked for twice, side by side.
export function MeasuredSignUp() {
  return (
    <View style={looks.table}>
      <View role="table">
        <View role="row" style={looks.row}>
          <Text role="columnheader" style={looks.name} />
          <Text role="columnheader" style={looks.head}>
            {words.from.nothing}
          </Text>
          <Text role="columnheader" style={[looks.head, looks.partsHead]}>
            {words.from.parts}
          </Text>
        </View>
        {words.rows.map(function showRow({ id, name, nothing, parts }) {
          return (
            <View key={id} role="row" style={[looks.row, looks.lineAbove]}>
              <Text role="rowheader" style={looks.name}>
                {name}
              </Text>
              <Text role="cell" style={looks.fact}>
                {nothing}
              </Text>
              <Text role="cell" style={[looks.fact, looks.partsFact]}>
                {parts}
              </Text>
            </View>
          )
        })}
      </View>
      <Text style={looks.method}>{words.method}</Text>
    </View>
  )
}

const looks = StyleSheet.create({
  table: {
    gap: 14,
  },
  row: {
    flexDirection: 'row',
    gap: 14,
    paddingVertical: 14,
  },
  lineAbove: {
    borderTopWidth: 1,
    borderTopColor: docsColors.hairline,
  },
  name: {
    flex: 1,
    color: design.mutedForeground,
    fontSize: 15,
    lineHeight: 22,
  },
  head: {
    flex: 1,
    color: design.mutedForeground,
    fontSize: 15,
    fontWeight: '500',
    lineHeight: 22,
  },
  partsHead: {
    color: docsColors.accent,
  },
  fact: {
    flex: 1,
    color: docsColors.reading,
    fontSize: 16,
    fontVariant: ['tabular-nums'],
    lineHeight: 22,
  },
  partsFact: {
    color: design.foreground,
    fontWeight: '600',
  },
  method: {
    color: design.mutedForeground,
    fontSize: 14,
    lineHeight: 22,
  },
})
