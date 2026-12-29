import { StyleSheet, View } from 'react-native'
import type { Design } from '../design/design'
import { prepareLooks, useDesign, useLooks } from '../design/design-provider'
import { Text } from '../design/text'
import { Icon } from '../icons/icon'
import type { CompareChangesWords } from './compare-changes-words'
import { type ComparedLine, readLineText } from './text-changes'

interface ChangedLineProps {
  // Null is the empty place next to a line that only the other version has.
  line: ComparedLine | null
  lineNumber: number | null
  words: CompareChangesWords
}

// A sign, a line through the words and a line under them say what happened.
// The color only makes it faster to find.
export function ChangedLine({ line, lineNumber, words }: ChangedLineProps) {
  const looks = useLooks(describeLooks)
  const design = useDesign()

  if (line == null) {
    return <View aria-hidden style={[looks.line, looks.emptyPlace]} />
  }

  const isRemoved = line.kind == 'removed'
  const isAdded = line.kind == 'added'

  return (
    <View
      accessibilityLabel={describeLine(line, words)}
      accessible
      role="listitem"
      style={looks.line}
    >
      {isRemoved && <View style={[looks.wash, looks.washRemoved]} />}
      {isAdded && <View style={[looks.wash, looks.washAdded]} />}

      <Text style={looks.number}>{lineNumber}</Text>

      <View style={looks.sign}>
        {isRemoved && (
          <Icon
            color={design.destructiveInk}
            height={SIGN_SIZE}
            name="minus"
            strokeWidth={2.25}
            width={SIGN_SIZE}
          />
        )}
        {isAdded && (
          <Icon
            color={design.foreground}
            height={SIGN_SIZE}
            name="plus"
            strokeWidth={2.25}
            width={SIGN_SIZE}
          />
        )}
      </View>

      <Text style={[looks.words, isRemoved && looks.wordsRemoved]}>
        {line.pieces.map(function drawPiece({ text, isChanged }, pieceNumber) {
          return (
            <Text
              // The pieces of a line are only ever drawn in this order.
              // biome-ignore lint/suspicious/noArrayIndexKey: a piece has no other name
              key={pieceNumber}
              style={[
                isChanged && isRemoved && looks.pieceRemoved,
                isChanged && isAdded && looks.pieceAdded,
              ]}
            >
              {text}
            </Text>
          )
        })}
      </Text>
    </View>
  )
}

const SIGN_SIZE = 14

function describeLine(line: ComparedLine, words: CompareChangesWords): string {
  const text = readLineText(line)

  if (line.kind == 'removed') {
    return words.removedLine(text)
  }

  if (line.kind == 'added') {
    return words.addedLine(text)
  }

  return text
}

function describeLooks(design: Design) {
  const lineHeight = Math.round(design.labelSize * 1.55)

  const looks = StyleSheet.create({
    line: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: 8,
      minHeight: lineHeight + 8,
      paddingVertical: 4,
      paddingHorizontal: 12,
    },
    emptyPlace: {
      backgroundColor: design.accent,
      opacity: 0.6,
    },
    wash: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      start: 0,
      end: 0,
    },
    washRemoved: {
      backgroundColor: design.destructive,
      opacity: 0.09,
    },
    washAdded: {
      backgroundColor: design.secondary,
    },
    number: {
      minWidth: 22,
      color: design.mutedForeground,
      fontSize: 12,
      fontVariant: ['tabular-nums'],
      lineHeight,
      textAlign: 'right',
    },
    sign: {
      width: SIGN_SIZE,
      height: lineHeight,
      justifyContent: 'center',
    },
    words: {
      flex: 1,
      color: design.foreground,
      fontSize: design.labelSize,
      lineHeight,
    },
    wordsRemoved: {
      color: design.mutedForeground,
    },
    pieceRemoved: {
      color: design.destructiveInk,
      textDecorationLine: 'line-through',
    },
    pieceAdded: {
      color: design.foreground,
      fontWeight: '700',
      textDecorationLine: 'underline',
    },
  })

  return looks
}

prepareLooks(describeLooks)
