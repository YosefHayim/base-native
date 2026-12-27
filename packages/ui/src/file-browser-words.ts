import { readByteLabel } from './file-upload'

// Every word the browser brings itself.
export interface FileBrowserLabels {
  top: string
  back: string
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
  retry: string
  cancelUpload: string
  emptyTitle: string
  emptyNote: string
  failedTitle: string
  loading: string
  more: string
  formatItems: (count: number) => string
  formatChosen: (count: number) => string
  formatBytes: (byteCount: number) => string
}

export const englishBrowserLabels: FileBrowserLabels = {
  top: 'Files',
  back: 'Back',
  upload: 'Upload',
  choose: 'Choose files',
  stopChoosing: 'Stop choosing',
  showList: 'Show as a list',
  showGrid: 'Show as pictures',
  orderBy: 'Order by',
  byName: 'Name',
  byDate: 'Date',
  bySize: 'Size',
  uploading: 'Uploading',
  uploadFailed: 'Not uploaded',
  retry: 'Try again',
  cancelUpload: 'Cancel',
  emptyTitle: 'Nothing in here yet',
  emptyNote: 'What you upload now lands in this folder.',
  failedTitle: 'This folder did not open',
  loading: 'Loading',
  more: 'Show more',
  formatItems: formatItemsInEnglish,
  formatChosen: formatChosenInEnglish,
  formatBytes: readByteLabel,
}

function formatItemsInEnglish(count: number): string {
  switch (count) {
    case 0:
      return 'Empty'

    case 1:
      return '1 item'

    default:
      return `${count} items`
  }
}

function formatChosenInEnglish(count: number): string {
  return `${count} chosen`
}
