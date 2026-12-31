// How a memory shelf works. How it looks is in memory-shelf.tsx.
import { type ReactNode, useState } from 'react'
import {
  type LayoutChangeEvent,
  type StyleProp,
  View,
  type ViewStyle,
} from 'react-native'

import type { SomeWords } from '../design/language'
import { useOwnValue } from '../hooks/use-own-value'
import { useWords } from '../hooks/use-words'
import { MemoryEditor } from './memory-shelf-editor'
import {
  countNotesPerShelf,
  type Memory,
  type RemovedMemory,
  removeMemory,
  restoreMemory,
  rewordMemory,
  toggleMemoryPause,
} from './memory-shelf-list'
import { MemoryNote } from './memory-shelf-note'
import {
  englishMemoryShelfWords,
  type MemoryShelfWords,
} from './memory-shelf-words'

export interface MemoryShelfProps {
  value?: Memory[]
  defaultValue?: Memory[]
  onValueChange?: (memories: Memory[]) => void
  allPaused?: boolean
  defaultAllPaused?: boolean
  onAllPausedChange?: (isAllPaused: boolean) => void
  title?: string
  words?: SomeWords<MemoryShelfWords>
  style?: StyleProp<ViewStyle>
}

export type MemoryShelfState = ReturnType<typeof useMemoryShelf>

interface Draft {
  words: string
  textWhenTyped: string
}

interface ShelfBoxProps {
  shelf: MemoryShelfState
  style: StyleProp<ViewStyle>
  children: ReactNode
}

interface ShelfTopicProps {
  topic: string
  style: StyleProp<ViewStyle>
  children: ReactNode
}

interface ShelfNoteProps {
  shelf: MemoryShelfState
  memory: Memory
  // Where it stands in its topic. The notes turn one after the other.
  order: number
}

interface ShelfEditorProps {
  shelf: MemoryShelfState
  memory: Memory
}

const NO_MEMORIES: Memory[] = []
const TURN_STEP_MILLISECONDS = 45

export function useMemoryShelf({
  value,
  defaultValue = NO_MEMORIES,
  onValueChange,
  allPaused,
  defaultAllPaused = false,
  onAllPausedChange,
  words: passedWords,
}: MemoryShelfProps) {
  const words = useWords('memoryShelf', englishMemoryShelfWords, passedWords)
  const [memories, changeMemories] = useOwnValue(
    value,
    defaultValue,
    onValueChange,
  )
  const [isAllPaused, changeAllPaused] = useOwnValue(
    allPaused,
    defaultAllPaused,
    onAllPausedChange,
  )
  const [openId, setOpenId] = useState<string | null>(null)
  const [returnId, setReturnId] = useState<string | null>(null)
  const [removed, setRemoved] = useState<RemovedMemory | null>(null)
  const [drafts, setDrafts] = useState(new Map<string, Draft>())
  const [notesPerShelf, setNotesPerShelf] = useState(2)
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

  function toggleAllPaused() {
    changeAllPaused(isAllPaused == false)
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

  function keepDraft(memory: Memory, typedWords: string) {
    const changedDrafts = new Map(drafts)
    const earlierDraft = drafts.get(memory.id)
    let textWhenTyped = memory.text

    if (earlierDraft != null) {
      textWhenTyped = earlierDraft.textWhenTyped
    }

    if (typedWords == memory.text) {
      changedDrafts.delete(memory.id)
    } else {
      changedDrafts.set(memory.id, { words: typedWords, textWhenTyped })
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

  return {
    words,
    memories,
    isAllPaused,
    openId,
    returnId,
    drafts,
    firstIds,
    notesPerShelf,
    thrownMemory,
    orphanDrafts,
    toggleAllPaused,
    closeNote,
    pressNote,
    keepDraft,
    dropDraft,
    saveWords,
    togglePause,
    forgetReturn,
    throwAway,
    undoRemoval,
    measureShelf,
  }
}

// Its width says how many notes fit on one board.
export function ShelfBox({ shelf, style, children }: ShelfBoxProps) {
  return (
    <View onLayout={shelf.measureShelf} style={style}>
      {children}
    </View>
  )
}

export function ShelfTopic({ topic, style, children }: ShelfTopicProps) {
  return (
    <View aria-label={topic} role="list" style={style}>
      {children}
    </View>
  )
}

export function ShelfNote({ shelf, memory, order }: ShelfNoteProps) {
  const { words } = shelf

  return (
    <MemoryNote
      isArriving={shelf.firstIds.has(memory.id) == false}
      isOpen={memory.id == shelf.openId}
      isTurned={shelf.isAllPaused || memory.state == 'paused'}
      memory={memory}
      isUnsaved={shelf.drafts.has(memory.id)}
      newLabel={words.newMemory}
      unsavedLabel={words.unsaved}
      onFocusTaken={shelf.forgetReturn}
      onPress={shelf.pressNote}
      pausedLabel={words.paused}
      shouldFocus={memory.id == shelf.returnId}
      turnDelay={order * TURN_STEP_MILLISECONDS}
    />
  )
}

// The field of the open note.
export function ShelfEditor({ shelf, memory }: ShelfEditorProps) {
  const draft = shelf.drafts.get(memory.id)
  let changedText: string | null = null

  if (draft != null && draft.textWhenTyped != memory.text) {
    changedText = memory.text
  }

  return (
    <MemoryEditor
      changedText={changedText}
      draft={draft?.words ?? memory.text}
      memory={memory}
      onClose={shelf.closeNote}
      onDraftChange={function keepTypedWords(typedWords) {
        shelf.keepDraft(memory, typedWords)
      }}
      onPauseToggle={shelf.togglePause}
      onRemove={shelf.throwAway}
      onSave={shelf.saveWords}
      words={shelf.words}
    />
  )
}
