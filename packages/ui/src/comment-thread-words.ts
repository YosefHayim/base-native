// Every word the thread brings itself.
export interface CommentThreadLabels {
  reply: string
  firstComment: string
  send: string
  sendAndResolve: string
  edit: string
  save: string
  cancel: string
  delete: string
  undo: string
  edited: string
  deleted: string
  sending: string
  failed: string
  retry: string
  now: string
  resolve: string
  resolved: string
  reopen: string
  formatEarlier: (count: number) => string
  formatCount: (count: number) => string
}

export const englishCommentLabels: CommentThreadLabels = {
  reply: 'Your answer',
  firstComment: 'Your comment',
  send: 'Send',
  sendAndResolve: 'Send and resolve',
  edit: 'Edit',
  save: 'Save',
  cancel: 'Cancel',
  delete: 'Delete',
  undo: 'Undo',
  edited: 'edited',
  deleted: 'This comment was deleted',
  sending: 'Sending',
  failed: 'Not sent',
  retry: 'Try again',
  now: 'Just now',
  resolve: 'Resolve',
  resolved: 'Resolved',
  reopen: 'Reopen',
  formatEarlier: formatEarlierInEnglish,
  formatCount: formatCountInEnglish,
}

function formatEarlierInEnglish(count: number): string {
  return `Show ${count} earlier answers`
}

function formatCountInEnglish(count: number): string {
  if (count == 1) {
    return '1 comment'
  }

  return `${count} comments`
}
