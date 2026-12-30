import { StyleSheet, View } from 'react-native'
import type { Design } from '../design/design'
import { prepareStyles, useStyles } from '../design/design-provider'
import { Skeleton } from '../feedback/skeleton'

const WAITING_ROWS = ['first', 'second', 'third']

interface LoadingCartRowsProps {
  label: string
}

// The shape of what comes, so nothing jumps when it is here.
export function LoadingCartRows({ label }: LoadingCartRowsProps) {
  const styles = useStyles(createStyles)

  return (
    <View accessibilityLabel={label} accessible role="status">
      {WAITING_ROWS.map(function showWaitingRow(row) {
        return (
          <View key={row} style={styles.row}>
            <Skeleton entrance="none" style={styles.picture} />
            <View style={styles.words}>
              <Skeleton entrance="none" style={styles.title} />
              <Skeleton entrance="none" style={styles.line} />
              <Skeleton entrance="none" style={styles.amount} />
            </View>
          </View>
        )
      })}
    </View>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    row: {
      flexDirection: 'row',
      gap: 14,
      paddingBottom: 36,
    },
    picture: {
      width: 84,
      height: 84,
      borderRadius: design.radiusLarge,
    },
    words: {
      flex: 1,
      gap: 8,
      paddingTop: 4,
    },
    title: {
      width: 148,
      height: 14,
    },
    line: {
      width: 88,
      height: 12,
    },
    amount: {
      width: 112,
      height: 36,
      marginTop: 6,
      borderRadius: 18,
    },
  })

  return styles
}

prepareStyles(createStyles)
