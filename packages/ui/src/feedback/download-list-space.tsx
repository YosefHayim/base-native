import { StyleSheet, View } from 'react-native'
import type { Design } from '../design/design'
import { prepareStyles, useStyles } from '../design/design-provider'
import { useLocale } from '../design/locale'
import { Announcement } from '../device/announcement'
import { Text } from '../words-and-labels/text'
import {
  type Download,
  listSpaceBlocks,
  readDownloadSpace,
} from './download-list-rules'
import type { DownloadListAllWords } from './download-list-words'

interface SpaceProps {
  downloads: readonly Download[]
  freeBytes: number | undefined
  words: DownloadListAllWords
}

// Every file is one block, as wide as it is large, and fills as it arrives. The
// blocks are a picture: the line below says the numbers.
export function DownloadSpaceBar({ downloads, freeBytes, words }: SpaceProps) {
  const styles = useStyles(createStyles)
  const locale = useLocale()
  const space = readDownloadSpace(downloads, freeBytes)
  const blocks = listSpaceBlocks(downloads)
  // One full block alone would say that everything is here.
  const hasBar = blocks.length > 1 || space.comingBytes > 0

  function writeSize(byteCount: number) {
    return words.formatBytes(byteCount, locale)
  }

  let comingWords = ''

  if (space.comingBytes > 0 && space.isMoreComing) {
    comingWords = words.moreToCome(writeSize(space.comingBytes))
  } else if (space.comingBytes > 0) {
    comingWords = words.toCome(writeSize(space.comingBytes))
  } else if (space.isMoreComing) {
    comingWords = words.unknownToCome
  }

  // Said once, when the space gets too small, and without the number, which
  // changes with every step.
  let spokenProblem = ''

  if (space.shortBytes > 0) {
    spokenProblem = words.noSpace
  }

  return (
    <View style={styles.space}>
      {hasBar && (
        <View aria-hidden style={styles.bar}>
          {blocks.map(function drawBlock(block) {
            const blockWidth = { flexGrow: block.width }
            const filledWidth = { width: `${block.filled * 100}%` } as const

            return (
              <View key={block.id} style={[styles.block, blockWidth]}>
                <View style={[styles.filled, filledWidth]} />
              </View>
            )
          })}
        </View>
      )}

      <View style={styles.amounts}>
        <Text style={styles.amount}>
          {words.used(writeSize(space.usedBytes))}
        </Text>
        {comingWords != '' && <Text style={styles.amount}>{comingWords}</Text>}
        {freeBytes != null && (
          <Text style={styles.amount}>{words.free(writeSize(freeBytes))}</Text>
        )}
      </View>

      {space.shortBytes > 0 && (
        <Text style={styles.short}>
          {words.tooLittleSpace(writeSize(space.shortBytes))}
        </Text>
      )}
      <Announcement words={spokenProblem} />
    </View>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    space: {
      gap: 8,
    },
    bar: {
      flexDirection: 'row',
      gap: 2,
      height: 10,
      overflow: 'hidden',
      borderRadius: 5,
    },
    // Even the smallest file leaves a sliver that can be seen.
    block: {
      minWidth: 3,
      flexBasis: 0,
      overflow: 'hidden',
      borderRadius: 2,
      backgroundColor: design.switchTrack,
    },
    filled: {
      height: '100%',
      backgroundColor: design.primary,
    },
    amounts: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      columnGap: 16,
      rowGap: 2,
    },
    amount: {
      color: design.mutedForeground,
      fontSize: 13,
      lineHeight: 18,
      fontVariant: ['tabular-nums'],
    },
    short: {
      color: design.destructiveInk,
      fontSize: 13,
      lineHeight: 18,
      fontWeight: '600',
    },
  })

  return styles
}

prepareStyles(createStyles)
