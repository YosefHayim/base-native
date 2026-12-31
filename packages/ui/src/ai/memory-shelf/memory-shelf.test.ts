import { describe, expect, it } from 'vitest'

import {
  countNotesPerShelf,
  groupByTopic,
  type Memory,
  removeMemory,
  restoreMemory,
  rewordMemory,
  splitIntoRows,
  toggleMemoryPause,
} from './memory-shelf-list'

const vegetarian: Memory = {
  id: 'food',
  text: 'Vegetarian',
  topic: 'Food',
  source: 'You said it',
}
const haifa: Memory = {
  id: 'city',
  text: 'Lives in Haifa',
  topic: 'Home',
  source: 'You said it',
}
const peanuts: Memory = {
  id: 'allergy',
  text: 'No peanuts',
  topic: 'Food',
  source: 'You said it',
}
const memories = [vegetarian, haifa, peanuts]

describe('memory shelf rules', () => {
  it('puts notes of one topic together, topics as they first appear', () => {
    expect(groupByTopic(memories)).toEqual([
      { topic: 'Food', memories: [vegetarian, peanuts] },
      { topic: 'Home', memories: [haifa] },
    ])
  })

  it('fits between one and four notes on a shelf', () => {
    expect(countNotesPerShelf(100)).toBe(1)
    expect(countNotesPerShelf(250)).toBe(2)
    expect(countNotesPerShelf(2000)).toBe(4)
    expect(splitIntoRows(memories, 2)).toEqual([[vegetarian, haifa], [peanuts]])
  })

  it('corrects the words of one note and never saves empty words', () => {
    const vegan = rewordMemory(memories, { ...vegetarian, text: ' Vegan ' })
    const emptied = rewordMemory(memories, { ...vegetarian, text: '  ' })

    expect(vegan[0]?.text).toBe('Vegan')
    expect(emptied[0]?.text).toBe('Vegetarian')
  })

  it('pauses a note and uses it again', () => {
    const paused = toggleMemoryPause(memories, 'city')

    expect(paused[1]?.state).toBe('paused')
    expect(toggleMemoryPause(paused, 'city')[1]?.state).toBeUndefined()
  })

  it('puts a thrown note back where it stood, only once', () => {
    const without = removeMemory(memories, 'city')
    const removed = { memory: haifa, place: 1 }
    const restored = restoreMemory(without, removed)

    expect(without).toEqual([vegetarian, peanuts])
    expect(restored).toEqual(memories)
    expect(restoreMemory(restored, removed)).toEqual(memories)
  })
})
