import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import { Icon } from 'touchmade/icon'

import copy from '@/copy/license.json'
import { docsColors } from '@/docs/theme/docs-colors'

const { uses } = copy

// The whole license page at one glance.
export function UsesTable() {
  return (
    <View accessibilityLabel={uses.title} role="table">
      <View role="rowgroup">
        <View role="row" style={styles.row}>
          <View role="columnheader" style={styles.useColumn}>
            <Text style={styles.columnName}>{uses.useColumn}</Text>
          </View>
          <View role="columnheader" style={styles.answerColumn}>
            <Text style={styles.columnName}>{uses.componentsColumn}</Text>
          </View>
          <View role="columnheader" style={styles.answerColumn}>
            <Text style={styles.columnName}>{uses.bookingColumn}</Text>
          </View>
        </View>
      </View>

      <View role="rowgroup">
        {uses.rows.map(function showUse({ use, withBooking }) {
          return (
            <View key={use} role="row" style={styles.row}>
              <View role="rowheader" style={styles.useColumn}>
                <Text style={styles.use}>{use}</Text>
              </View>
              <Answer isAllowed />
              <Answer isAllowed={withBooking} />
            </View>
          )
        })}
      </View>
    </View>
  )
}

function Answer({ isAllowed }: { isAllowed: boolean }) {
  return (
    <View role="cell" style={styles.answerColumn}>
      <View style={styles.signAndWord}>
        {isAllowed && (
          <>
            <Icon color="foreground" height={16} name="check" width={16} />
            <Text style={styles.yes}>{uses.yes}</Text>
          </>
        )}
        {isAllowed == false && (
          <>
            <Icon color="mutedForeground" height={16} name="close" width={16} />
            <Text style={styles.no}>{uses.no}</Text>
          </>
        )}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    columnGap: 12,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: docsColors.hairline,
  },
  useColumn: {
    flex: 1,
    alignItems: 'flex-start',
  },
  answerColumn: {
    width: 88,
    alignItems: 'flex-start',
  },
  columnName: {
    color: design.mutedForeground,
    fontSize: 13,
    lineHeight: 20,
  },
  use: {
    color: design.foreground,
    fontSize: 15,
    lineHeight: 24,
  },
  signAndWord: {
    height: 24,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  yes: {
    color: design.foreground,
    fontSize: 15,
    fontWeight: '600',
    lineHeight: 24,
  },
  no: {
    color: design.mutedForeground,
    fontSize: 15,
    lineHeight: 24,
  },
})
