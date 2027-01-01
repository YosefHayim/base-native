import type { ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'
import Svg, { Path, Rect } from 'react-native-svg'
import { drawInsideRing } from '../../design/inside-ring'
import {
  type Design,
  prepareStyles,
  useDesign,
  useStyles,
} from '../../design/touchmade'
import { CheckMark } from '../../icons/check-mark'
import { Entrance } from '../../motion/entrance/entrance'
import { Text } from '../../words-and-labels/text/text'
import { splitIntoColumns } from './columns'
import {
  type Detail,
  type DetailListProps,
  DetailRowFrame,
  DetailValue,
  useDetailListWords,
} from './parts'

export type { Detail, DetailListColumns } from './parts'

export function DetailList({
  details,
  columns = 'auto',
  words: passedWords,
  onCopy,
  style,
  entrance,
}: DetailListProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const words = useDetailListWords(passedWords)

  // A value that doesn't fit beside its label goes below it, over the whole
  // width.
  function showWords(detail: Detail, shownLabel: string, sign: ReactNode) {
    const { value, content } = detail
    let shownValue = content

    if (content == null && (value == null || value == '')) {
      shownValue = (
        <Text style={[styles.value, styles.emptyValue]}>{words.notSet}</Text>
      )
    }

    if (content == null && value != null && value != '') {
      shownValue = <DetailValue value={value} style={styles.value} />
    }

    return (
      <>
        <Text style={styles.label}>{shownLabel}</Text>

        <View style={styles.valueAndSign}>
          {shownValue}
          {sign}
        </View>
      </>
    )
  }

  function showCopySign(isCopied: boolean) {
    if (isCopied) {
      return (
        <View style={styles.sign}>
          <CheckMark color={design.foreground} />
        </View>
      )
    }

    return (
      <View style={styles.sign}>
        <Svg aria-hidden fill="none" height={14} viewBox="0 0 16 16" width={14}>
          <Rect
            height="8.5"
            rx="2"
            stroke={design.mutedForeground}
            strokeWidth={1.5}
            width="8.5"
            x="5.5"
            y="5.5"
          />
          <Path
            d="M3.4 10.4A1.5 1.5 0 0 1 2 8.9V4a2 2 0 0 1 2-2h4.9a1.5 1.5 0 0 1 1.5 1.4"
            stroke={design.mutedForeground}
            strokeLinecap="round"
            strokeWidth={1.5}
          />
        </Svg>
      </View>
    )
  }

  function showDetail(detail: Detail) {
    return (
      <View key={detail.label} role="listitem" style={styles.line}>
        <DetailRowFrame
          detail={detail}
          copyLabel={words.copy}
          copiedLabel={words.copied}
          onCopy={onCopy}
          style={[styles.row, detail.content != null && styles.contentRow]}
          copyStyle={[styles.row, styles.copyRow]}
          pressedStyle={styles.pressed}
          showWords={function showRowWords(shownLabel, sign) {
            return showWords(detail, shownLabel, sign)
          }}
          showSign={showCopySign}
        />
      </View>
    )
  }

  function showColumns() {
    if (columns == 'one') {
      return <View style={styles.lines}>{details.map(showDetail)}</View>
    }

    const [firstColumn, secondColumn] = splitIntoColumns(details)

    return (
      <View style={[styles.lines, styles.columns]}>
        <View role="presentation" style={styles.column}>
          {firstColumn.map(showDetail)}
        </View>
        <View role="presentation" style={styles.column}>
          {secondColumn.map(showDetail)}
        </View>
      </View>
    )
  }

  return (
    <Entrance preset={entrance} style={style}>
      <View role="list" style={styles.clip}>
        {showColumns()}
      </View>
    </Entrance>
  )
}

const LINE_THICKNESS = 1
const ROW_ROOM = 8
// Two columns stand side by side as soon as each has this much room.
const COLUMN_WIDTH = 260

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    // Hides the line above the first row, in one column and in two.
    clip: {
      marginHorizontal: -ROW_ROOM,
      overflow: 'hidden',
      paddingHorizontal: ROW_ROOM,
    },
    lines: {
      marginTop: -LINE_THICKNESS,
    },
    columns: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      columnGap: design.dialogPadding * 1.5,
    },
    column: {
      flexBasis: COLUMN_WIDTH,
      flexGrow: 1,
      flexShrink: 1,
    },
    line: {
      borderTopWidth: LINE_THICKNESS,
      borderTopColor: design.border,
    },
    row: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'flex-start',
      justifyContent: 'space-between',
      columnGap: design.dialogGap,
      rowGap: 2,
      minHeight: 44,
      paddingVertical: 12,
    },
    // Room between the words and the focus ring, which is drawn inward because
    // the list cuts off what is outside.
    copyRow: {
      marginHorizontal: -ROW_ROOM,
      paddingHorizontal: ROW_ROOM,
      borderRadius: design.radiusMedium,
      ...drawInsideRing(design.radiusMedium, 2),
    },
    contentRow: {
      alignItems: 'center',
    },
    pressed: {
      opacity: 0.6,
    },
    label: {
      color: design.mutedForeground,
      flexShrink: 0,
      fontSize: design.labelSize,
      lineHeight: 20,
      maxWidth: '100%',
    },
    valueAndSign: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: design.actionGap,
      maxWidth: '100%',
    },
    value: {
      color: design.foreground,
      flexShrink: 1,
      fontSize: design.labelSize,
      fontVariant: ['tabular-nums'],
      fontWeight: '500',
      lineHeight: 20,
    },
    emptyValue: {
      color: design.mutedForeground,
      fontWeight: '400',
    },
    // The copy sign, and the check after it was copied.
    sign: {
      alignItems: 'center',
      flexShrink: 0,
      height: 20,
      justifyContent: 'center',
      width: 16,
    },
  })

  return styles
}

prepareStyles(createStyles)
