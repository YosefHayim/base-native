import { StyleSheet } from 'react-native'

import {
  type Design,
  prepareStyles,
  useDesign,
  useStyles,
} from '../design/touchmade'
import { type NumberTickerProps, NumberTickerRoot } from './number-ticker-parts'

export {
  type NumberTickerSize,
  splitIntoPieces,
  useNumberWriter,
  writeWithCommas,
} from './number-ticker-parts'

export function NumberTicker({
  numberEffect = 'roll',
  ...settings
}: NumberTickerProps) {
  const design = useDesign()
  const styles = useStyles(createStyles)

  return (
    <NumberTickerRoot
      {...settings}
      numberEffect={numberEffect}
      fontSizes={{
        sm: design.bodySize,
        md: design.pageTitleSize,
        lg: design.pageTitleSize * 1.6,
      }}
      frameStyle={styles.frame}
      letterStyle={styles.letters}
      lineHeightShare={LINE_HEIGHT_SHARE}
      rollMilliseconds={ROLL_MILLISECONDS}
      spokenStyle={styles.spokenText}
    />
  )
}

const ROLL_MILLISECONDS = 700
const LINE_HEIGHT_SHARE = 1.2

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    frame: {
      alignSelf: 'flex-start',
    },
    letters: {
      color: design.foreground,
      fontWeight: '600',
      fontVariant: ['tabular-nums'],
      includeFontPadding: false,
    },
    spokenText: {
      position: 'absolute',
      top: 0,
      start: 0,
      end: 0,
      color: design.transparent,
    },
  })

  return styles
}

prepareStyles(createStyles)
