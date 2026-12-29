import { type ReactNode, useEffect, useState } from 'react'
import {
  Pressable,
  type PressableStateCallbackType,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import Svg, { Path, Rect } from 'react-native-svg'
import type { Design } from '../design/design'
import { prepareLooks, useDesign, useLooks } from '../design/design-provider'
import { drawInsideRing } from '../design/inside-ring'
import { Text } from '../design/text'
import { Announcement } from '../device/announcement'
import { copyText } from '../device/copy-text'
import { useWords } from '../hooks/use-words'
import { CheckMark } from '../icons/check-mark'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { readTextDirection } from '../motion/moving-number-text'
import { splitIntoColumns } from './detail-list-columns'

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    detailList: DetailListWords
  }
}

interface DetailListWords {
  notSet: string
  copy: string
  copied: string
}

const englishWords = {
  notSet: 'Not set',
}

export interface Detail {
  label: string
  // Null and an empty text show the words for a missing value.
  value: string | null
  // Drawn in place of the value, such as a badge. The value is then only said.
  content?: ReactNode
  copyable?: boolean
  // What is copied, when the value is written nicer than it is used.
  copyValue?: string
}

export type DetailListColumns = 'auto' | 'one'

interface DetailListProps {
  details: readonly Detail[]
  columns?: DetailListColumns
  emptyLabel?: string
  copyLabel?: string
  copiedLabel?: string
  // A phone has no clipboard of its own, so there the app copies here.
  onCopy?: (text: string) => void | Promise<void>
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface DetailRowProps {
  detail: Detail
  emptyLabel: string
  copyLabel: string
  copiedLabel: string
  onCopy?: ((text: string) => void | Promise<void>) | undefined
}

interface DetailWordsProps {
  detail: Detail
  shownLabel: string
  emptyLabel: string
  children?: ReactNode
}

interface CopyGlyphProps {
  isCopied: boolean
}

export function DetailList({
  details,
  columns = 'auto',
  emptyLabel,
  copyLabel,
  copiedLabel,
  onCopy,
  style,
  entrance,
}: DetailListProps) {
  const looks = useLooks(describeLooks)
  const words = useWords('detailList', englishWords, {
    notSet: emptyLabel,
    copy: copyLabel,
    copied: copiedLabel,
  })

  function showDetail(detail: Detail) {
    return (
      <View key={detail.label} role="listitem" style={looks.line}>
        <DetailRow
          copiedLabel={words.copied}
          copyLabel={words.copy}
          detail={detail}
          emptyLabel={words.notSet}
          onCopy={onCopy}
        />
      </View>
    )
  }

  if (columns == 'one') {
    return (
      <Entrance preset={entrance} style={style}>
        <View role="list" style={looks.clip}>
          <View style={looks.lines}>{details.map(showDetail)}</View>
        </View>
      </Entrance>
    )
  }

  const [firstColumn, secondColumn] = splitIntoColumns(details)

  return (
    <Entrance preset={entrance} style={style}>
      <View role="list" style={looks.clip}>
        <View style={[looks.lines, looks.columns]}>
          <View role="presentation" style={looks.column}>
            {firstColumn.map(showDetail)}
          </View>
          <View role="presentation" style={looks.column}>
            {secondColumn.map(showDetail)}
          </View>
        </View>
      </View>
    </Entrance>
  )
}

function DetailRow({
  detail,
  emptyLabel,
  copyLabel,
  copiedLabel,
  onCopy,
}: DetailRowProps) {
  const looks = useLooks(describeLooks)
  const [copyCount, setCopyCount] = useState(0)
  const [isCopied, setIsCopied] = useState(false)

  useEffect(
    function showLabelAgain() {
      if (copyCount == 0) {
        return
      }

      const copiedTimer = setTimeout(function forgetCopy() {
        setIsCopied(false)
      }, COPIED_MILLISECONDS)

      return function stopWaiting() {
        clearTimeout(copiedTimer)
      }
    },
    [copyCount],
  )

  const { label, value } = detail
  const isEmpty = value == null || value == ''

  if (detail.copyable != true || isEmpty) {
    return (
      <View style={[looks.row, detail.content != null && looks.contentRow]}>
        <DetailWords
          detail={detail}
          emptyLabel={emptyLabel}
          shownLabel={label}
        />
      </View>
    )
  }

  const copiedText = detail.copyValue ?? value

  async function handlePress() {
    const didCopy = await copyText(copiedText, onCopy)

    if (didCopy) {
      setIsCopied(true)
      setCopyCount(copyCount + 1)
    }
  }

  function pickRowLook({ pressed }: PressableStateCallbackType) {
    return [looks.row, looks.copyRow, pressed && looks.pressed]
  }

  let shownLabel = label
  let spokenWords = ''

  if (isCopied) {
    shownLabel = copiedLabel
    spokenWords = copiedLabel
  }

  return (
    <>
      <Pressable
        accessibilityLabel={`${label}, ${value}`}
        accessibilityHint={copyLabel}
        accessibilityRole="button"
        onPress={handlePress}
        style={pickRowLook}
      >
        <DetailWords
          detail={detail}
          emptyLabel={emptyLabel}
          shownLabel={shownLabel}
        >
          <CopyGlyph isCopied={isCopied} />
        </DetailWords>
      </Pressable>
      <Announcement words={spokenWords} />
    </>
  )
}

// A value that doesn't fit beside its label goes below it, over the whole width.
function DetailWords({
  detail,
  shownLabel,
  emptyLabel,
  children,
}: DetailWordsProps) {
  const looks = useLooks(describeLooks)
  const { value, content } = detail
  const isEmpty = value == null || value == ''

  return (
    <>
      <Text style={looks.label}>{shownLabel}</Text>

      <View style={looks.valueAndGlyph}>
        {content != null && content}

        {content == null && isEmpty && (
          <Text style={[looks.value, looks.emptyValue]}>{emptyLabel}</Text>
        )}

        {content == null && isEmpty == false && (
          <Text
            style={[
              looks.value,
              { writingDirection: readTextDirection(value) },
            ]}
          >
            {value}
          </Text>
        )}

        {children}
      </View>
    </>
  )
}

function CopyGlyph({ isCopied }: CopyGlyphProps) {
  const looks = useLooks(describeLooks)
  const design = useDesign()

  if (isCopied) {
    return (
      <View style={looks.glyph}>
        <CheckMark color={design.foreground} />
      </View>
    )
  }

  return (
    <View style={looks.glyph}>
      <Svg fill="none" height={14} viewBox="0 0 16 16" width={14}>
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

const COPIED_MILLISECONDS = 1800
const LINE_THICKNESS = 1
const ROW_ROOM = 8
// Two columns stand side by side as soon as each has this much room.
const COLUMN_WIDTH = 260

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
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
    valueAndGlyph: {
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
    glyph: {
      alignItems: 'center',
      flexShrink: 0,
      height: 20,
      justifyContent: 'center',
      width: 16,
    },
  })

  return looks
}

prepareLooks(describeLooks)
