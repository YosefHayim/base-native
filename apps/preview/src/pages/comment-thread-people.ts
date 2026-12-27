import type { ThreadComment } from 'base-native/comment-thread'

import copy from '@/copy/comment-thread.json'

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

function findPerson(personId: string) {
  switch (personId) {
    case 'noa':
      return copy.people.noa

    case 'tomas':
      return copy.people.tomas

    default:
      return copy.people.ines
  }
}
