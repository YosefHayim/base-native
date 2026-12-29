import { useMemo, useState } from 'react'
import {
  type LayoutChangeEvent,
  Pressable,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareLooks, useLooks } from '../design/design-provider'
import { drawInsideRing } from '../design/inside-ring'
import type { SomeWords } from '../design/language'
import { Text } from '../design/text'
import { useWords } from '../hooks/use-words'
import { Icon } from '../icons/icon'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { ChangedLine } from './compare-changes-line'
import {
  type CompareChangesWords,
  englishCompareChangesWords,
} from './compare-changes-words'
import {
  type ComparedLine,
  compareTexts,
  countLines,
  foldUnchanged,
  isSameLine,
  isSamePair,
  type LinePair,
  pairLines,
} from './text-changes'

export type CompareChangesLayout = 'auto' | 'column' | 'beside'

interface CompareChangesProps {
  // What a screen reader calls the comparison.
  label: string
  before: string
  after: string
  // Auto shows the versions beside each other once there is room for both.
  layout?: CompareChangesLayout
  // How many lines stay around a change. The others fold away.
  linesAround?: number
  words?: SomeWords<CompareChangesWords>
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

export function CompareChanges({
  label,
  before,
  after,
  layout = 'auto',
  linesAround = 2,
  words: ownWords,
  style,
  entrance,
}: CompareChangesProps) {
  const looks = useLooks(describeLooks)
  const words = useWords('compareChanges', englishCompareChangesWords, ownWords)
  const [width, setWidth] = useState(0)
  // The first line of each stretch that was opened, so it stays open when the
  // phone is turned.
  const [openFolds, setOpenFolds] = useState<readonly number[]>([])

  const lines = useMemo(
    function compareVersions() {
      return compareTexts(before, after)
    },
    [before, after],
  )

  const isBeside =
    layout == 'beside' || (layout == 'auto' && width >= ROOM_FOR_TWO)
  const isUnchanged = lines.every(isSameLine)

  function openFold(firstLine: number) {
    setOpenFolds([...openFolds, firstLine])
  }

  function measureWidth({ nativeEvent }: LayoutChangeEvent) {
    setWidth(nativeEvent.layout.width)
  }

  return (
    <Entrance preset={entrance} style={[looks.frame, style]}>
      <View aria-label={label} onLayout={measureWidth} role="group">
        <View style={looks.summary}>
          {isUnchanged && (
            <Text style={looks.summaryWords}>{words.noChanges}</Text>
          )}

          {isUnchanged == false && (
            <>
              <Text style={looks.summaryWords}>
                {words.removedCount(countLines(lines, 'removed'))}
              </Text>
              <Text style={looks.summaryWords}>
                {words.addedCount(countLines(lines, 'added'))}
              </Text>
            </>
          )}
        </View>

        {isBeside && (
          <PairedVersions
            lines={lines}
            linesAround={linesAround}
            openFolds={openFolds}
            words={words}
            onOpenFold={openFold}
          />
        )}

        {isBeside == false && (
          <JoinedVersions
            lines={lines}
            linesAround={linesAround}
            openFolds={openFolds}
            words={words}
            onOpenFold={openFold}
          />
        )}
      </View>
    </Entrance>
  )
}

interface VersionsProps {
  lines: readonly ComparedLine[]
  linesAround: number
  openFolds: readonly number[]
  words: CompareChangesWords
  onOpenFold: (firstLine: number) => void
}

function JoinedVersions({
  lines,
  linesAround,
  openFolds,
  words,
  onOpenFold,
}: VersionsProps) {
  const looks = useLooks(describeLooks)
  const parts = foldUnchanged({
    rows: lines,
    isUnchanged: isSameLine,
    linesAround,
  })

  return (
    <View role="list" style={looks.lines}>
      {parts.map(function drawPart(part) {
        const firstLine = part.rows[0]?.afterNumber ?? 0

        if (part.isFolded && openFolds.includes(firstLine) == false) {
          return (
            <Fold
              firstLine={firstLine}
              key={firstLine}
              lineCount={part.rows.length}
              words={words}
              onOpen={onOpenFold}
            />
          )
        }

        return part.rows.map(function drawLine(line) {
          return (
            <ChangedLine
              key={`${line.beforeNumber}-${line.afterNumber}`}
              line={line}
              lineNumber={line.afterNumber ?? line.beforeNumber}
              words={words}
            />
          )
        })
      })}
    </View>
  )
}

function PairedVersions({
  lines,
  linesAround,
  openFolds,
  words,
  onOpenFold,
}: VersionsProps) {
  const looks = useLooks(describeLooks)
  const parts = foldUnchanged({
    rows: pairLines(lines),
    isUnchanged: isSamePair,
    linesAround,
  })

  return (
    <>
      <View style={looks.pair}>
        <Text style={looks.version}>{words.before}</Text>
        <Text style={looks.version}>{words.after}</Text>
      </View>

      <View role="list" style={looks.lines}>
        {parts.map(function drawPart(part) {
          const firstLine = part.rows[0]?.after?.afterNumber ?? 0

          if (part.isFolded && openFolds.includes(firstLine) == false) {
            return (
              <Fold
                firstLine={firstLine}
                key={firstLine}
                lineCount={part.rows.length}
                words={words}
                onOpen={onOpenFold}
              />
            )
          }

          return part.rows.map(function drawPair(pair) {
            return (
              <PairedLine key={writePairKey(pair)} pair={pair} words={words} />
            )
          })
        })}
      </View>
    </>
  )
}

interface PairedLineProps {
  pair: LinePair
  words: CompareChangesWords
}

// A line that is the same in both is drawn twice and heard once.
function PairedLine({ pair: { before, after }, words }: PairedLineProps) {
  const looks = useLooks(describeLooks)
  const isSame = before?.kind == 'same'

  return (
    <View role="none" style={looks.pair}>
      <View
        accessibilityElementsHidden={isSame}
        aria-hidden={isSame}
        importantForAccessibility={pickReach(isSame)}
        role="none"
        style={looks.half}
      >
        <ChangedLine
          line={before}
          lineNumber={before?.beforeNumber ?? null}
          words={words}
        />
      </View>
      <View role="none" style={looks.half}>
        <ChangedLine
          line={after}
          lineNumber={after?.afterNumber ?? null}
          words={words}
        />
      </View>
    </View>
  )
}

interface FoldProps {
  firstLine: number
  lineCount: number
  words: CompareChangesWords
  onOpen: (firstLine: number) => void
}

function Fold({ firstLine, lineCount, words, onOpen }: FoldProps) {
  const looks = useLooks(describeLooks)

  function handleOpen() {
    onOpen(firstLine)
  }

  return (
    <View role="listitem">
      <Pressable
        accessibilityRole="button"
        onPress={handleOpen}
        style={looks.fold}
      >
        <Icon color="mutedForeground" height={14} name="plus" width={14} />
        <Text style={looks.foldWords}>{words.unchangedCount(lineCount)}</Text>
      </Pressable>
    </View>
  )
}

// Two columns of about forty letters each.
const ROOM_FOR_TWO = 620

function writePairKey({ before, after }: LinePair): string {
  return `${before?.beforeNumber}-${after?.afterNumber}`
}

function pickReach(isUnheard: boolean) {
  if (isUnheard) {
    return 'no-hide-descendants'
  }

  return 'auto'
}

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    frame: {
      width: '100%',
      overflow: 'hidden',
      borderWidth: 1,
      borderColor: design.border,
      borderRadius: design.radiusLarge,
      borderCurve: 'continuous',
      backgroundColor: design.background,
    },
    summary: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      columnGap: 16,
      paddingVertical: 12,
      paddingHorizontal: 12,
      borderBottomWidth: 1,
      borderBottomColor: design.border,
    },
    summaryWords: {
      color: design.foreground,
      fontSize: design.labelSize,
      fontVariant: ['tabular-nums'],
      fontWeight: '600',
    },
    lines: {
      paddingVertical: 4,
    },
    pair: {
      flexDirection: 'row',
    },
    half: {
      flex: 1,
      minWidth: 0,
    },
    version: {
      flex: 1,
      paddingTop: 10,
      paddingHorizontal: 12,
      color: design.mutedForeground,
      fontSize: 12,
      fontWeight: '600',
    },
    fold: {
      minHeight: 44,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      // The sign stands below the signs of the lines.
      paddingStart: 42,
      paddingEnd: 12,
      ...drawInsideRing(design.radiusMedium),
    },
    foldWords: {
      flexShrink: 1,
      color: design.mutedForeground,
      fontSize: 13,
      fontWeight: '500',
    },
  })

  return looks
}

prepareLooks(describeLooks)
