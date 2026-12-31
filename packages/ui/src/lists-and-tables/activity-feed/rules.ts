import type { ReactNode } from 'react'
import type { DrawnPerson } from '../../people/people-description'

export interface ActivityChange {
  id: string
  personName: string
  // The address of a photo. Without one the person is drawn.
  photo?: string
  // How the drawn person looks, as in Avatar.
  person?: Partial<DrawnPerson>
  // Follows the name, such as "approved the quote".
  action: string
  timeLabel: string
  note?: string
  unread?: boolean
}

export interface ActivityItem {
  id: string
  title: string
  // The newest first.
  changes: readonly ActivityChange[]
  // Below the words, such as an Attachment with a file. It takes its own
  // presses, so a file opens and the entry doesn't.
  content?: ReactNode
}

export interface PilePlace {
  change: ActivityChange
  // 0 lies on top. Everybody who can't be seen in the pile lies at its bottom.
  depth: number
  isSeenInPile: boolean
}

export const MOST_PEOPLE_IN_PILE = 3

// Everybody lies in the pile once, with the newest change on top.
export function placeInPile(changes: readonly ActivityChange[]): PilePlace[] {
  const peopleInPile: string[] = []

  return changes.map(function placeChange(change) {
    const isThereAlready = peopleInPile.includes(change.personName)
    const isPileFull = peopleInPile.length == MOST_PEOPLE_IN_PILE

    if (isThereAlready || isPileFull) {
      return {
        change,
        depth: Math.max(peopleInPile.length - 1, 0),
        isSeenInPile: false,
      }
    }

    peopleInPile.push(change.personName)

    return { change, depth: peopleInPile.length - 1, isSeenInPile: true }
  })
}

// What nobody has looked at yet: the app calls it unread, and it wasn't open.
export function listNewChanges(
  changes: readonly ActivityChange[],
  seenChangeIds: readonly string[],
): ActivityChange[] {
  return changes.filter(function isNew({ id, unread }) {
    return unread == true && seenChangeIds.includes(id) == false
  })
}
