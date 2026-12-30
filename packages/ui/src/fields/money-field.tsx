import { StyleSheet } from 'react-native'

import { type Design, prepareStyles, useStyles } from '../design/touchmade'
import {
  MoneyBox,
  type MoneyFieldProps,
  MoneyInput,
  MoneySymbol,
} from './money-field-parts'

export function MoneyField(settings: MoneyFieldProps) {
  const styles = useStyles(createStyles)

  return (
    <MoneyBox settings={settings}>
      <MoneySymbol
        place="before"
        slotStyle={[styles.symbolSlot, styles.spaceBefore]}
        style={styles.symbol}
        emptyStyle={styles.symbolQuiet}
      />
      <MoneyInput
        slotStyle={styles.inputSlot}
        afterSymbolStyle={styles.inputAfterSymbol}
        beforeSymbolStyle={styles.inputBeforeSymbol}
        style={styles.input}
      />
      <MoneySymbol
        place="after"
        slotStyle={[styles.symbolSlot, styles.spaceAfter]}
        style={styles.symbol}
        emptyStyle={styles.symbolQuiet}
      />
    </MoneyBox>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    input: {
      flex: 1,
      minWidth: 0,
      margin: 0,
      paddingVertical: 0,
      paddingHorizontal: design.captionGap,
      color: design.foreground,
      fontSize: design.labelSize,
      fontVariant: ['tabular-nums'],
      outlineStyle: 'solid',
      outlineWidth: 0,
    },
    // A browser gives the text itself its own direction, so only what is around
    // it can tell the two sides of the field apart.
    inputSlot: {
      flex: 1,
      minWidth: 0,
    },
    inputAfterSymbol: {
      paddingEnd: design.fieldPaddingHorizontal - design.captionGap,
    },
    inputBeforeSymbol: {
      paddingStart: design.fieldPaddingHorizontal - design.captionGap,
    },
    symbolSlot: {
      justifyContent: 'center',
    },
    spaceBefore: {
      paddingStart: design.fieldPaddingHorizontal,
    },
    spaceAfter: {
      paddingEnd: design.fieldPaddingHorizontal,
    },
    symbol: {
      color: design.foreground,
      fontSize: design.labelSize,
    },
    symbolQuiet: {
      color: design.mutedForeground,
    },
  })

  return styles
}

prepareStyles(createStyles)
