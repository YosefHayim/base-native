export interface Memory {
  id: string
  text: string
  theme: string
  source: string
  state?: 'new' | 'paused' | undefined
}

export interface RemovedMemory {
  memory: Memory
  place: number
}

export interface ThemeShelf {
  theme: string
  memories: Memory[]
}

const LEAST_NOTE_WIDTH = 118

// Themes stand in the order in which each one first appears.
export function groupByTheme(memories: Memory[]): ThemeShelf[] {
  const themes = new Set(
    memories.map(function readTheme(memory) {
      return memory.theme
    }),
  )

  return Array.from(themes, function fillShelf(theme) {
    const themeMemories = memories.filter(function hasTheme(memory) {
      return memory.theme == theme
    })

    return { theme, memories: themeMemories }
  })
}

export function countNotesPerShelf(width: number): number {
  const fittingCount = Math.floor(width / LEAST_NOTE_WIDTH)

  return Math.min(Math.max(fittingCount, 1), 4)
}

export function splitIntoRows(memories: Memory[], perRow: number) {
  const rows: Memory[][] = []

  for (const place of memories.keys()) {
    if (place % perRow == 0) {
      const row = memories.slice(place, place + perRow)

      rows.push(row)
    }
  }

  return rows
}

export function rewordMemory(memories: Memory[], reworded: Memory) {
  const text = reworded.text.trim()

  return memories.map(function reword(memory) {
    if (memory.id != reworded.id || text == '') {
      return memory
    }

    return { ...memory, text }
  })
}

export function toggleMemoryPause(memories: Memory[], id: string) {
  return memories.map(function toggle(memory): Memory {
    if (memory.id != id) {
      return memory
    }

    if (memory.state == 'paused') {
      return { ...memory, state: undefined }
    }

    return { ...memory, state: 'paused' }
  })
}

export function removeMemory(memories: Memory[], id: string) {
  return memories.filter(function staysOnShelf(memory) {
    return memory.id != id
  })
}

// The app may have changed the list since, so an id is never put back twice.
export function restoreMemory(memories: Memory[], removed: RemovedMemory) {
  const isBackAlready = memories.some(function isSame(memory) {
    return memory.id == removed.memory.id
  })

  if (isBackAlready) {
    return memories
  }

  const restored = [...memories]

  restored.splice(removed.place, 0, removed.memory)

  return restored
}
