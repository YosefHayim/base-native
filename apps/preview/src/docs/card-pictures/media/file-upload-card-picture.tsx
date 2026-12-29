import { design } from 'touchmade/design'
import { readFileIconSide } from 'touchmade/file-icon'
import { FileUpload, type UploadFile } from 'touchmade/file-upload'

import copy from '@/copy/file-upload.json'

import { FittedCardPicture } from '@/docs/card-pictures/card-picture-frame'

export function FileUploadCardPicture() {
  return (
    <FittedCardPicture
      cardPictureHeight={uploadCardPictureHeight}
      cardPictureWidth={uploadCardPictureWidth}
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
    </FittedCardPicture>
  )
}

const uploadRowHeight =
  design.fieldPaddingHorizontal * 2 + readFileIconSide('md')
const uploadCardPictureWidth = 260
// The row that adds a file, and one file.
const uploadCardPictureHeight = uploadRowHeight * 2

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
