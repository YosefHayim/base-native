import { memo, useContext } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import type { Design } from '../design/design'
import { prepareLooks, useDesign, useLooks } from '../design/design-provider'
import { Text } from '../design/text'
import { CheckMark } from '../icons/check-mark'
import type { ListBlock, ListItem, MarkdownBlock } from './markdown-blocks'
import { MarkdownCode } from './markdown-code-box'
import { MarkdownPhrases } from './markdown-phrases'
import {
  LINE_HEIGHT_SHARE,
  SharedReading,
  useLetterSize,
} from './markdown-reading'
import { MarkdownTable } from './markdown-table'
import { readPhrases } from './markdown-words'

interface MarkdownBlocksProps {
  blocks: readonly MarkdownBlock[]
  isStillWriting: boolean
  isDone?: boolean
  depth?: number
}

interface BlockProps {
  block: MarkdownBlock
  isFirst: boolean
  isStillWriting: boolean
  isDone: boolean
  depth: number
}

interface HeadingProps {
  level: number
  words: string
  isFirst: boolean
  isStillWriting: boolean
}

interface ListProps {
  list: ListBlock
  isStillWriting: boolean
  depth: number
}

interface ItemSignProps {
  item: ListItem
  itemNumber: number | null
  depth: number
}

export function MarkdownBlocks({
  blocks,
  isStillWriting,
  isDone = false,
  depth = 0,
}: MarkdownBlocksProps) {
  const looks = useLooks(describeLooks)

  return (
    <View style={pickBlocksGap(depth, looks)}>
      {blocks.map(function showBlock(block, place) {
        const blockKey = String(place)

        return (
          <Block
            block={block}
            depth={depth}
            isDone={isDone}
            isFirst={place == 0}
            isStillWriting={isStillWriting && place == blocks.length - 1}
            key={blockKey}
          />
        )
      })}
    </View>
  )
}

// A long answer arrives word by word, and only its last block changes.
const Block = memo(function Block({
  block,
  isFirst,
  isStillWriting,
  isDone,
  depth,
}: BlockProps) {
  const looks = useLooks(describeLooks)

  switch (block.kind) {
    case 'heading':
      return (
        <Heading
          isFirst={isFirst}
          isStillWriting={isStillWriting}
          level={block.level}
          words={block.words}
        />
      )

    case 'paragraph':
      return (
        <MarkdownPhrases
          isStillWriting={isStillWriting}
          style={isDone && looks.doneWords}
          words={block.words}
        />
      )

    case 'quote':
      return (
        <View style={looks.quote}>
          <MarkdownBlocks
            blocks={block.blocks}
            isStillWriting={isStillWriting}
          />
        </View>
      )

    case 'list':
      return <List depth={depth} isStillWriting={isStillWriting} list={block} />

    case 'code':
      return <MarkdownCode code={block.code} language={block.language} />

    case 'table':
      return <MarkdownTable isStillWriting={isStillWriting} table={block} />

    case 'rule':
      return <View role="separator" style={looks.rule} />
  }
}, isSameBlock)

function isSameBlock(before: BlockProps, after: BlockProps): boolean {
  return (
    before.block.source == after.block.source &&
    before.block.firstLine == after.block.firstLine &&
    before.block.kind == after.block.kind &&
    before.isFirst == after.isFirst &&
    before.isDone == after.isDone &&
    before.isStillWriting == after.isStillWriting
  )
}

function Heading({ level, words, isFirst, isStillWriting }: HeadingProps) {
  const looks = useLooks(describeLooks)
  const letterSize = useLetterSize() * readHeadingScale(level)
  const lettersLook = {
    fontSize: letterSize,
    lineHeight: letterSize * HEADING_LINE_HEIGHT_SHARE,
    letterSpacing: letterSize * HEADING_LETTER_SPACE,
  }

  return (
    <View
      aria-level={level}
      role="heading"
      style={[looks.heading, isFirst == false && looks.headingAfterText]}
    >
      <MarkdownPhrases
        isStillWriting={isStillWriting}
        style={[looks.headingWords, lettersLook]}
        words={words}
      />
    </View>
  )
}

function List({ list, isStillWriting, depth }: ListProps) {
  const looks = useLooks(describeLooks)
  const letterSize = useLetterSize()
  const lastNumber = (list.firstNumber ?? 0) + list.items.length - 1
  const signLook = {
    width: measureSignWidth(list, lastNumber, letterSize),
    minHeight: letterSize * LINE_HEIGHT_SHARE,
  }

  return (
    <View role="list" style={looks.list}>
      {list.items.map(function showItem(item, place) {
        const isLastItem = place == list.items.length - 1

        return (
          <View key={item.line} role="listitem" style={looks.item}>
            <View style={[looks.sign, signLook]}>
              <ItemSign
                depth={depth}
                item={item}
                itemNumber={readItemNumber(list, place)}
              />
            </View>

            <View style={looks.itemWords}>
              <MarkdownBlocks
                blocks={item.blocks}
                depth={depth + 1}
                isDone={item.task == 'done'}
                isStillWriting={isStillWriting && isLastItem}
              />
            </View>
          </View>
        )
      })}
    </View>
  )
}

function ItemSign({ item, itemNumber, depth }: ItemSignProps) {
  const looks = useLooks(describeLooks)
  const letterSize = useLetterSize()

  if (item.task != null) {
    return <TaskBox item={item} />
  }

  if (itemNumber != null) {
    const numberLook = {
      fontSize: letterSize,
      lineHeight: letterSize * LINE_HEIGHT_SHARE,
    }

    return <Text style={[looks.number, numberLook]}>{`${itemNumber}.`}</Text>
  }

  const bulletPlace = {
    marginTop: (letterSize * LINE_HEIGHT_SHARE - BULLET_SIDE) / 2,
  }

  return (
    <View
      aria-hidden
      style={[looks.bullet, bulletPlace, depth > 0 && looks.innerBullet]}
    />
  )
}

function TaskBox({ item }: { item: ListItem }) {
  const looks = useLooks(describeLooks)
  const design = useDesign()
  const letterSize = useLetterSize()
  const { canChangeTasks, changeTask } = useContext(SharedReading)
  const isDone = item.task == 'done'
  const boxPlace = {
    marginTop: (letterSize * LINE_HEIGHT_SHARE - TASK_BOX_SIDE) / 2,
  }

  function handlePress() {
    changeTask(item.line)
  }

  return (
    <Pressable
      accessibilityLabel={readTaskWords(item)}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: isDone, disabled: !canChangeTasks }}
      aria-checked={isDone}
      disabled={canChangeTasks == false}
      hitSlop={TASK_BOX_TOUCH_ROOM}
      onPress={handlePress}
      style={[looks.taskBox, boxPlace, isDone && looks.taskBoxDone]}
    >
      {isDone && <CheckMark color={design.primaryForeground} />}
    </Pressable>
  )
}

function readTaskWords(item: ListItem): string {
  const [firstBlock] = item.blocks

  if (firstBlock == null || firstBlock.kind != 'paragraph') {
    return ''
  }

  return readPhrases(firstBlock.words)
    .map(function toWords(phrase) {
      return phrase.words
    })
    .join('')
}

function readItemNumber(list: ListBlock, place: number): number | null {
  if (list.firstNumber == null) {
    return null
  }

  return list.firstNumber + place
}

// Numbers end on one line, so 9. and 10. stand under each other.
function measureSignWidth(
  list: ListBlock,
  lastNumber: number,
  letterSize: number,
): number {
  if (list.firstNumber == null) {
    return TASK_BOX_SIDE
  }

  const digitCount = String(lastNumber).length

  return Math.max(digitCount * letterSize * 0.62 + 5, TASK_BOX_SIDE)
}

function readHeadingScale(level: number): number {
  return HEADING_SCALES[level - 1] ?? 1
}

const HEADING_SCALES = [1.5, 1.25, 1.1]
const HEADING_LINE_HEIGHT_SHARE = 1.3
const HEADING_LETTER_SPACE = -0.018
const BULLET_SIDE = 5
const TASK_BOX_SIDE = 18
const TASK_BOX_TOUCH_ROOM = 13

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    blocks: {
      gap: 12,
    },
    innerBlocks: {
      gap: 6,
    },
    heading: {
      marginBottom: -4,
    },
    headingAfterText: {
      marginTop: 10,
    },
    headingWords: {
      fontWeight: '600',
    },
    doneWords: {
      color: design.mutedForeground,
    },
    quote: {
      paddingStart: 14,
      borderStartWidth: 2,
      borderStartColor: design.ring,
    },
    list: {
      gap: 6,
    },
    item: {
      flexDirection: 'row',
      gap: 10,
    },
    itemWords: {
      flex: 1,
      minWidth: 0,
    },
    sign: {
      alignItems: 'flex-end',
    },
    number: {
      color: design.mutedForeground,
      fontVariant: ['tabular-nums'],
    },
    bullet: {
      width: BULLET_SIDE,
      height: BULLET_SIDE,
      marginEnd: (TASK_BOX_SIDE - BULLET_SIDE) / 2,
      borderWidth: 1,
      borderColor: design.mutedForeground,
      borderRadius: BULLET_SIDE,
      backgroundColor: design.mutedForeground,
    },
    innerBullet: {
      backgroundColor: design.transparent,
    },
    taskBox: {
      width: TASK_BOX_SIDE,
      height: TASK_BOX_SIDE,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1.5,
      borderColor: design.ring,
      borderRadius: Math.min(design.radiusMedium, 6),
      borderCurve: 'continuous',
    },
    taskBoxDone: {
      borderColor: design.primary,
      backgroundColor: design.primary,
    },
    rule: {
      height: 1,
      marginVertical: 6,
      backgroundColor: design.border,
    },
  })

  return looks
}

type Looks = ReturnType<typeof describeLooks>

function pickBlocksGap(depth: number, looks: Looks) {
  if (depth > 0) {
    return looks.innerBlocks
  }

  return looks.blocks
}

prepareLooks(describeLooks)
