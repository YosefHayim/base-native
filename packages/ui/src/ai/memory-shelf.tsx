import { useState } from 'react'
import {
  type LayoutChangeEvent,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareLooks, useLooks } from '../design/design-provider'
import { Text } from '../design/text'
import { useWords } from '../hooks/use-words'
import { MemoryEditor, ShelfButton } from './memory-shelf-editor'
import {
  countNotesPerShelf,
  groupByTopic,
  type Memory,
  type RemovedMemory,
  removeMemory,
  restoreMemory,
  rewordMemory,
  splitIntoRows,
  toggleMemoryPause,
} from './memory-shelf-list'
import { MemoryNote } from './memory-shelf-note'
import { englishMemoryShelfWords } from './memory-shelf-words'

export type { Memory } from './memory-shelf-list'

interface MemoryShelfProps {
  value?: Memory[]
  defaultValue?: Memory[]
  onValueChange?: (memories: Memory[]) => void
  allPaused?: boolean
  defaultAllPaused?: boolean
  onAllPausedChange?: (isAllPaused: boolean) => void
  title?: string
  pauseAllLabel?: string
  resumeAllLabel?: string
  wordsLabel?: string
  saveLabel?: string
  closeLabel?: string
  pauseLabel?: string
  resumeLabel?: string
  removeLabel?: string
  removedLabel?: string
  undoLabel?: string
  pausedLabel?: string
  newLabel?: string
  emptyLabel?: string
  unsavedLabel?: string
  changedLabel?: string
  discardLabel?: string
  style?: StyleProp<ViewStyle>
}

interface Draft {
  words: string
  textWhenTyped: string
}

const NO_MEMORIES: Memory[] = []
const TURN_STEP_MILLISECONDS = 45

export function MemoryShelf({
  value,
  defaultValue = NO_MEMORIES,
  onValueChange,
  allPaused,
  defaultAllPaused = false,
  onAllPausedChange,
  title,
  pauseAllLabel,
  resumeAllLabel,
  wordsLabel,
  saveLabel,
  closeLabel,
  pauseLabel,
  resumeLabel,
  removeLabel,
  removedLabel,
  undoLabel,
  pausedLabel,
  newLabel,
  emptyLabel,
  unsavedLabel,
  changedLabel,
  discardLabel,
  style,
}: MemoryShelfProps) {
  const looks = useLooks(describeLooks)
  const words = useWords('memoryShelf', englishMemoryShelfWords, {
    pauseAll: pauseAllLabel,
    resumeAll: resumeAllLabel,
    rememberedField: wordsLabel,
    save: saveLabel,
    close: closeLabel,
    pause: pauseLabel,
    resume: resumeLabel,
    remove: removeLabel,
    removed: removedLabel,
    undo: undoLabel,
    paused: pausedLabel,
    newMemory: newLabel,
    nothingRemembered: emptyLabel,
    unsaved: unsavedLabel,
    changedTo: changedLabel,
    discard: discardLabel,
  })
  const [ownMemories, setOwnMemories] = useState(defaultValue)
  const [isOwnAllPaused, setIsOwnAllPaused] = useState(defaultAllPaused)
  const [openId, setOpenId] = useState<string | null>(null)
  const [returnId, setReturnId] = useState<string | null>(null)
  const [removed, setRemoved] = useState<RemovedMemory | null>(null)
  const [drafts, setDrafts] = useState(new Map<string, Draft>())
  const [notesPerShelf, setNotesPerShelf] = useState(2)
  const memories = value ?? ownMemories
  const isAllPaused = allPaused ?? isOwnAllPaused
  const [firstIds] = useState(function rememberFirstIds() {
    return new Set(
      memories.map(function readId(memory) {
        return memory.id
      }),
    )
  })

  // The app may have put a thrown note back by itself.
  const isRemovedBack = memories.some(function isRemovedOne(memory) {
    return memory.id == removed?.memory.id
  })
  let thrownMemory: Memory | null = null

  if (removed != null && isRemovedBack == false) {
    thrownMemory = removed.memory
  }

  function changeMemories(changed: Memory[]) {
    setOwnMemories(changed)

    if (onValueChange != null) {
      onValueChange(changed)
    }
  }

  function toggleAllPaused() {
    const isNowPaused = isAllPaused == false

    setIsOwnAllPaused(isNowPaused)

    if (onAllPausedChange != null) {
      onAllPausedChange(isNowPaused)
    }
  }

  function closeNote() {
    setReturnId(openId)
    setOpenId(null)
  }

  function pressNote(id: string) {
    setReturnId(null)

    if (id == openId) {
      setOpenId(null)
      return
    }

    setOpenId(id)
  }

  function keepDraft(memory: Memory, words: string) {
    const changedDrafts = new Map(drafts)
    const earlierDraft = drafts.get(memory.id)
    let textWhenTyped = memory.text

    if (earlierDraft != null) {
      textWhenTyped = earlierDraft.textWhenTyped
    }

    if (words == memory.text) {
      changedDrafts.delete(memory.id)
    } else {
      changedDrafts.set(memory.id, { words, textWhenTyped })
    }

    setDrafts(changedDrafts)
  }

  function dropDraft(id: string) {
    const changedDrafts = new Map(drafts)

    changedDrafts.delete(id)
    setDrafts(changedDrafts)
  }

  function saveWords(reworded: Memory) {
    dropDraft(reworded.id)
    changeMemories(rewordMemory(memories, reworded))
    closeNote()
  }

  function togglePause(id: string) {
    changeMemories(toggleMemoryPause(memories, id))
    closeNote()
  }

  function forgetReturn() {
    setReturnId(null)
  }

  function throwAway(id: string) {
    // The note thrown before this one can't be undone anymore.
    if (thrownMemory != null) {
      dropDraft(thrownMemory.id)
    }

    for (const [place, memory] of memories.entries()) {
      if (memory.id == id) {
        setRemoved({ memory, place })
      }
    }

    setOpenId(null)
    changeMemories(removeMemory(memories, id))
  }

  function undoRemoval() {
    if (removed == null) {
      return
    }

    changeMemories(restoreMemory(memories, removed))
    setReturnId(removed.memory.id)
    setRemoved(null)
  }

  function measureShelf(event: LayoutChangeEvent) {
    const { width } = event.nativeEvent.layout

    setNotesPerShelf(countNotesPerShelf(width))
  }

  // Typed words whose note the app has taken away stay readable.
  const orphanDrafts = Array.from(drafts).filter(function hasNoNote([id]) {
    const isOnShelf = memories.some(function isSame(memory) {
      return memory.id == id
    })

    return isOnShelf == false && removed?.memory.id != id
  })

  let allPausedWord = words.pauseAll

  if (isAllPaused) {
    allPausedWord = words.resumeAll
  }

  return (
    <View onLayout={measureShelf} style={[looks.frame, style]}>
      <View style={looks.heading}>
        <Text role="heading" style={looks.title}>
          {title}
        </Text>

        {memories.length > 0 && (
          <ShelfButton label={allPausedWord} onPress={toggleAllPaused} />
        )}
      </View>

      {memories.length == 0 && (
        <Text style={looks.empty}>{words.nothingRemembered}</Text>
      )}

      {groupByTopic(memories).map(function showTopic(shelf) {
        const rows = splitIntoRows(shelf.memories, notesPerShelf)

        return (
          <View
            aria-label={shelf.topic}
            key={shelf.topic}
            role="list"
            style={looks.topic}
          >
            <Text style={looks.topicName}>{shelf.topic}</Text>

            {rows.flatMap(function showRow(row, rowPlace) {
              const openMemory = row.find(function isOpenOne(memory) {
                return memory.id == openId
              })
              let openDraft = ''
              let changedText: string | null = null

              if (openMemory != null) {
                const draft = drafts.get(openMemory.id)
                openDraft = draft?.words ?? openMemory.text

                if (draft != null && draft.textWhenTyped != openMemory.text) {
                  changedText = openMemory.text
                }
              }

              const emptySpots = Array.from(
                { length: notesPerShelf - row.length },
                function nameSpot(_, spot) {
                  return `spot-${spot}`
                },
              )

              const shelfRow = (
                <View key={row[0]?.id} style={looks.row}>
                  <View style={looks.notes}>
                    {row.map(function showNote(memory, place) {
                      const order = rowPlace * notesPerShelf + place

                      return (
                        <MemoryNote
                          isArriving={firstIds.has(memory.id) == false}
                          isOpen={memory.id == openId}
                          isTurned={isAllPaused || memory.state == 'paused'}
                          key={memory.id}
                          memory={memory}
                          isUnsaved={drafts.has(memory.id)}
                          newLabel={words.newMemory}
                          unsavedLabel={words.unsaved}
                          onFocusTaken={forgetReturn}
                          onPress={pressNote}
                          pausedLabel={words.paused}
                          shouldFocus={memory.id == returnId}
                          turnDelay={order * TURN_STEP_MILLISECONDS}
                        />
                      )
                    })}
                    {emptySpots.map(function showSpot(spot) {
                      return <View key={spot} style={looks.spot} />
                    })}
                  </View>

                  <View style={looks.board} />
                  <View style={looks.boardEdge} />
                </View>
              )

              if (openMemory == null) {
                return [shelfRow]
              }

              // Beside its row, not in it: a note that moves to another row
              // would take the field away from under the typing person.
              const editor = (
                <MemoryEditor
                  changedText={changedText}
                  draft={openDraft}
                  key={`editor-${openMemory.id}`}
                  memory={openMemory}
                  onClose={closeNote}
                  onDraftChange={function keepTypedWords(typedWords) {
                    keepDraft(openMemory, typedWords)
                  }}
                  onPauseToggle={togglePause}
                  onRemove={throwAway}
                  onSave={saveWords}
                  words={words}
                />
              )

              return [shelfRow, editor]
            })}
          </View>
        )
      })}

      {orphanDrafts.map(function showOrphan([id, draft]) {
        return (
          <View key={id} style={looks.removed}>
            <Text style={looks.removedWords}>
              {`${words.unsaved}: ${draft.words}`}
            </Text>
            <ShelfButton
              label={words.discard}
              onPress={function discardDraft() {
                dropDraft(id)
              }}
            />
          </View>
        )
      })}

      <View accessibilityLiveRegion="polite">
        {thrownMemory != null && (
          <View key={thrownMemory.id} style={looks.removed}>
            <Text numberOfLines={1} style={looks.removedWords}>
              {`${words.removed}: ${thrownMemory.text}`}
            </Text>
            <ShelfButton label={words.undo} onPress={undoRemoval} shouldFocus />
          </View>
        )}
      </View>
    </View>
  )
}

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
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

  return looks
}

prepareLooks(describeLooks)
