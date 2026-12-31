import type { DrawnPerson } from '../../people/people-description'

export interface CommentAuthor {
  id: string
  name: string
  // The address of a photo. Without one a small face is drawn from the name.
  picture?: string
  // How that face looks, as in Avatar.
  person?: Partial<DrawnPerson> | undefined
}

export interface ThreadComment {
  id: string
  author: CommentAuthor
  text: string
  timeLabel: string
  edited?: boolean
  // It is gone, but it has answers, so its place stays.
  deleted?: boolean
  status?: 'sending' | 'failed'
}

export type CommentChange =
  | { type: 'add'; comment: ThreadComment }
  | { type: 'edit'; comment: ThreadComment }
  | { type: 'delete'; comment: ThreadComment }

interface FoldedThread {
  opening: ThreadComment | undefined
  hiddenCount: number
  answers: readonly ThreadComment[]
}

const ANSWERS_ALWAYS_SHOWN = 2

// The question and the latest answers tell most. The ones between wait behind
// one line, but a single one is shown: the line would take as much room.
export function foldThread(
  comments: readonly ThreadComment[],
  isUnfolded: boolean,
): FoldedThread {
  const [opening, ...answers] = comments
  const hiddenCount = answers.length - ANSWERS_ALWAYS_SHOWN

  if (isUnfolded || hiddenCount < 2) {
    return { opening, hiddenCount: 0, answers }
  }

  return { opening, hiddenCount, answers: answers.slice(hiddenCount) }
}

// Good until the server gives the comment its own.
export function createCommentId(author: CommentAuthor): string {
  return `${author.id}-${Date.now()}`
}

export function hasWords(text: string): boolean {
  return text.trim() != ''
}

export function editComment(
  comments: readonly ThreadComment[],
  editedComment: ThreadComment,
): readonly ThreadComment[] {
  return comments.map(function pickComment(comment) {
    if (comment.id == editedComment.id) {
      return editedComment
    }

    return comment
  })
}

// Answers to a question that is gone make no sense, so its place stays.
export function deleteComment(
  comments: readonly ThreadComment[],
  commentId: string,
): readonly ThreadComment[] {
  const opening = comments.at(0)

  if (opening?.id == commentId && comments.length > 1) {
    return editComment(comments, { ...opening, text: '', deleted: true })
  }

  return comments.filter(function isKept(comment) {
    return comment.id != commentId
  })
}

export function countComments(comments: readonly ThreadComment[]): number {
  const readableComments = comments.filter(function isReadable(comment) {
    return comment.deleted != true
  })

  return readableComments.length
}
