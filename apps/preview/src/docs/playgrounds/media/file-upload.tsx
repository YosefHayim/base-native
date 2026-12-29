import { FileUpload, type UploadFile } from 'touchmade/file-upload'

import copy from '@/copy/file-upload.json'

import { createPlayground } from '@/docs/playground-section/playground'

const files: UploadFile[] = [
  {
    id: 'train',
    name: copy.showcaseTrain,
    kind: 'pdf',
    byteCount: 188416,
    progress: 40,
    status: 'uploading',
    statusLabel: copy.uploading,
  },
  {
    id: 'hotel',
    name: copy.showcaseHotel,
    kind: 'pdf',
    byteCount: 94208,
    progress: 70,
    status: 'failed',
    statusLabel: copy.failed,
  },
]

const uploadWidth = { width: 320, maxWidth: '100%' } as const

function leaveUploadPress() {}

export const fileUploadPlayground = createPlayground({
  control: FileUpload,
  apiRows: copy.api,
  importsByPath: { 'touchmade/file-upload': { FileUpload } },
  start: (
    <FileUpload
      files={files}
      hint={copy.showcaseHint}
      prompt={copy.showcasePrompt}
      retryLabel={copy.retry}
      style={uploadWidth}
      onPress={leaveUploadPress}
      onRemove={leaveUploadPress}
      onRetry={leaveUploadPress}
    />
  ),
  dataTypes: { files: 'UploadFile[]' },
})
