import type { ThreadComment } from 'touchmade/comment-thread'
import { giveFace } from '@/docs/example-apps/example-people'
import copy from './words.json'

interface WrittenComment {
  id: string
  author: string
  text: string
  timeLabel: string
  edited?: boolean
  status?: string
}

export function readComments(
  writtenComments: readonly WrittenComment[],
): readonly ThreadComment[] {
  return writtenComments.map(function toComment(written): ThreadComment {
    const { id, text, timeLabel, edited = false } = written
    const comment = {
      id,
      author: findPerson(written.author),
      text,
      timeLabel,
      edited,
    }

    if (written.status == 'failed') {
      return { ...comment, status: 'failed' }
    }

    return comment
  })
}

const tomas = giveFace(copy.people.tomas)
const ines = giveFace(copy.people.ines)

// The one who writes the comments in every example.
export const writer = giveFace(copy.people.noa)

function findPerson(personId: string) {
  switch (personId) {
    case 'noa':
      return writer

    case 'tomas':
      return tomas

    default:
      return ines
  }
}
