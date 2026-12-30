import { StyleSheet, View } from 'react-native'

import { type Design, prepareStyles, useStyles } from '../design/touchmade'
import { Text } from '../words-and-labels/text'
import { ShelfButton } from './memory-shelf-editor'
import { groupByTopic, type Memory, splitIntoRows } from './memory-shelf-list'
import {
  type MemoryShelfProps,
  type MemoryShelfState,
  ShelfBox,
  ShelfEditor,
  ShelfNote,
  ShelfTopic,
  useMemoryShelf,
} from './memory-shelf-parts'

export type { Memory } from './memory-shelf-list'

export function MemoryShelf(settings: MemoryShelfProps) {
  const { title, style } = settings
  const styles = useStyles(createStyles)
  const shelf = useMemoryShelf(settings)
  const { words, memories } = shelf
  let allPausedWord = words.pauseAll

  if (shelf.isAllPaused) {
    allPausedWord = words.resumeAll
  }

  return (
    <ShelfBox shelf={shelf} style={[styles.frame, style]}>
      <View style={styles.heading}>
        <Text role="heading" style={styles.title}>
          {title}
        </Text>

        {memories.length > 0 && (
          <ShelfButton label={allPausedWord} onPress={shelf.toggleAllPaused} />
        )}
      </View>

      {memories.length == 0 && (
        <Text style={styles.empty}>{words.nothingRemembered}</Text>
      )}

      {groupByTopic(memories).map(function showTopic(topicNotes) {
        const rows = splitIntoRows(topicNotes.memories, shelf.notesPerShelf)

        return (
          <ShelfTopic
            key={topicNotes.topic}
            style={styles.topic}
            topic={topicNotes.topic}
          >
            <Text style={styles.topicName}>{topicNotes.topic}</Text>

            {rows.flatMap(function showRow(row, rowPlace) {
              const openMemory = row.find(function isOpenOne(memory) {
                return memory.id == shelf.openId
              })
              const shelfRow = (
                <ShelfRow
                  key={row[0]?.id}
                  notes={row}
                  rowPlace={rowPlace}
                  shelf={shelf}
                />
              )

              if (openMemory == null) {
                return [shelfRow]
              }

              // Beside its row, not in it: a note that moves to another row
              // would take the field away from under the typing person.
              const editor = (
                <ShelfEditor
                  key={`editor-${openMemory.id}`}
                  memory={openMemory}
                  shelf={shelf}
                />
              )

              return [shelfRow, editor]
            })}
          </ShelfTopic>
        )
      })}

      {shelf.orphanDrafts.map(function showOrphan([id, draft]) {
        return (
          <View key={id} style={styles.removed}>
            <Text style={styles.removedWords}>
              {`${words.unsaved}: ${draft.words}`}
            </Text>
            <ShelfButton
              label={words.discard}
              onPress={function discardDraft() {
                shelf.dropDraft(id)
              }}
            />
          </View>
        )
      })}

      <View accessibilityLiveRegion="polite">
        {shelf.thrownMemory != null && (
          <View key={shelf.thrownMemory.id} style={styles.removed}>
            <Text numberOfLines={1} style={styles.removedWords}>
              {`${words.removed}: ${shelf.thrownMemory.text}`}
            </Text>
            <ShelfButton
              label={words.undo}
              onPress={shelf.undoRemoval}
              shouldFocus
            />
          </View>
        )}
      </View>
    </ShelfBox>
  )
}

interface ShelfRowProps {
  notes: readonly Memory[]
  rowPlace: number
  shelf: MemoryShelfState
}

// One board and the notes standing on it.
function ShelfRow({ notes, rowPlace, shelf }: ShelfRowProps) {
  const styles = useStyles(createStyles)
  const emptySpots = Array.from(
    { length: shelf.notesPerShelf - notes.length },
    function nameSpot(_, spot) {
      return `spot-${spot}`
    },
  )

  return (
    <View style={styles.row}>
      <View style={styles.notes}>
        {notes.map(function showNote(memory, place) {
          return (
            <ShelfNote
              key={memory.id}
              memory={memory}
              order={rowPlace * shelf.notesPerShelf + place}
              shelf={shelf}
            />
          )
        })}
        {emptySpots.map(function showSpot(spot) {
          return <View key={spot} style={styles.spot} />
        })}
      </View>

      <View style={styles.board} />
      <View style={styles.boardEdge} />
    </View>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    frame: {
      alignSelf: 'stretch',
      gap: 18,
    },
    heading: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 8,
    },
    title: {
      flexShrink: 1,
      color: design.foreground,
      fontSize: design.bodySize,
      fontWeight: '600',
      letterSpacing: -0.4,
    },
    empty: {
      paddingVertical: 32,
      color: design.mutedForeground,
      fontSize: 14,
      textAlign: 'center',
      borderBottomWidth: 5,
      borderBottomColor: design.border,
    },
    topic: {
      gap: 10,
    },
    topicName: {
      color: design.mutedForeground,
      fontSize: 13,
      fontWeight: '500',
    },
    row: {
      marginBottom: 4,
    },
    notes: {
      flexDirection: 'row',
      alignItems: 'stretch',
      gap: 8,
      paddingHorizontal: 12,
    },
    spot: {
      flex: 1,
    },
    // The top of the board, lit, and below it the edge that casts the shadow.
    board: {
      height: 4,
      borderTopStartRadius: 2,
      borderTopEndRadius: 2,
      backgroundColor: design.secondary,
    },
    boardEdge: {
      height: 5,
      borderBottomStartRadius: 2,
      borderBottomEndRadius: 2,
      backgroundColor: design.border,
      boxShadow:
        '0 6px 10px rgba(0, 0, 0, 0.12), 0 2px 3px rgba(0, 0, 0, 0.08)',
    },
    removed: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 12,
    },
    removedWords: {
      flexShrink: 1,
      color: design.mutedForeground,
      fontSize: 13,
    },
  })

  return styles
}

prepareStyles(createStyles)
