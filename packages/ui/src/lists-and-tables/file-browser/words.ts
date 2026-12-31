import type { SharedWords } from '../../design/language'

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    fileBrowser: FileBrowserWords
  }
}

export interface FileBrowserWords
  extends Pick<SharedWords, 'back' | 'cancel' | 'loading' | 'tryAgain'> {
  top: string
  upload: string
  choose: string
  stopChoosing: string
  showList: string
  showGrid: string
  orderBy: string
  byName: string
  byDate: string
  bySize: string
  uploading: string
  uploadFailed: string
  emptyTitle: string
  emptyNote: string
  failedTitle: string
  more: string
  formatItems: (count: number) => string
  formatChosen: (count: number) => string
}

// Every word the browser brings itself, and how it writes the size of a file.
export interface FileBrowserAllWords extends FileBrowserWords {
  formatBytes: (byteCount: number) => string
}

export const englishFileBrowserWords = {
  top: 'Files',
  orderBy: 'Order by',
  byName: 'Name',
  byDate: 'Date',
  bySize: 'Size',
  uploading: 'Uploading',
  uploadFailed: 'Not uploaded',
  emptyTitle: 'Nothing in here yet',
  emptyNote: 'What you upload now lands in this folder.',
  failedTitle: 'This folder did not open',
  more: 'Show more',
  formatItems: function formatItems(count: number) {
    switch (count) {
      case 0:
        return 'Empty'

      case 1:
        return '1 item'

      default:
        return `${count} items`
    }
  },
  formatChosen: function formatChosen(count: number) {
    return `${count} chosen`
  },
  // Only heard, with a screen reader.
  upload: 'Upload',
  choose: 'Choose files',
  stopChoosing: 'Stop choosing',
  showList: 'Show as a list',
  showGrid: 'Show as pictures',
}
