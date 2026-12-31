import type { SharedWords } from '../../design/language'

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    commentThread: CommentThreadWords
  }
}

// Every word the thread brings itself.
export interface CommentThreadWords
  extends Pick<SharedWords, 'cancel' | 'send' | 'tryAgain' | 'undo'> {
  reply: string
  firstComment: string
  sendAndResolve: string
  edit: string
  save: string
  delete: string
  edited: string
  deleted: string
  sending: string
  failed: string
  now: string
  resolve: string
  resolved: string
  reopen: string
  formatEarlier: (count: number) => string
  formatCount: (count: number) => string
}

export const englishCommentWords = {
  // In the empty field of a thread that has comments, and of one that has none.
  reply: 'Your answer',
  firstComment: 'Your comment',
  sendAndResolve: 'Send and resolve',
  edit: 'Edit',
  save: 'Save',
  delete: 'Delete',
  // Behind the time of a changed comment.
  edited: 'edited',
  deleted: 'This comment was deleted',
  sending: 'Sending',
  failed: 'Not sent',
  now: 'Just now',
  resolved: 'Resolved',
  reopen: 'Reopen',
  formatEarlier(count: number) {
    return `Show ${count} earlier answers`
  },
  formatCount(count: number) {
    if (count == 1) {
      return '1 comment'
    }

    return `${count} comments`
  },
  // Only heard, with a screen reader.
  resolve: 'Resolve',
}
