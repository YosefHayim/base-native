import { design } from 'touchmade/design'
import { readFileIconSide } from 'touchmade/file-icon'
import { FileUpload, type UploadFile } from 'touchmade/file-upload'

import copy from '@/copy/file-upload.json'

import { FittedSample } from './sample-frame'

export function FileUploadSample() {
  return (
    <FittedSample
      sampleHeight={uploadSampleHeight}
      sampleWidth={uploadSampleWidth}
    >
      <FileUpload
        entrance="none"
        files={notesUpload}
        hint={copy.hint}
        onPress={leaveUploadPress}
        onRemove={leaveUploadPress}
        onRetry={leaveUploadPress}
        prompt={copy.prompt}
        retryLabel={copy.retry}
      />
    </FittedSample>
  )
}

const uploadRowHeight =
  design.fieldPaddingHorizontal * 2 + readFileIconSide('md')
const uploadSampleWidth = 260
// The row that adds a file, and one file.
const uploadSampleHeight = uploadRowHeight * 2

function leaveUploadPress() {}

const notesByteCount = 24576
const notesProgress = 40

const notesFile = {
  id: 'notes',
  name: copy.notes,
  kind: 'pdf',
  byteCount: notesByteCount,
  progress: notesProgress,
  status: 'uploading',
  statusLabel: copy.uploading,
} satisfies UploadFile

const notesUpload = [notesFile] satisfies readonly UploadFile[]
