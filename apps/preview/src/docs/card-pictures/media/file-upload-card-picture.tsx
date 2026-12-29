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

// The control sets a font size and no line height. The system font adds 3.
const systemLineExtra = 3
const labelLineHeight = design.labelSize + systemLineExtra
const uploadBorderWidth = 1
const uploadZoneLineCount = 2
const uploadDetailLineCount = 3
const uploadDetailGapCount = 3
const fileMarkSide = readFileIconSide('sm')
const uploadZoneHeight =
  design.dialogPadding * 2 +
  uploadBorderWidth * 2 +
  labelLineHeight * uploadZoneLineCount +
  design.captionGap
const uploadTrackHeight = design.captionGap
const uploadDetailHeight =
  labelLineHeight * uploadDetailLineCount +
  design.captionGap * uploadDetailGapCount +
  uploadTrackHeight
const uploadRowContentHeight = Math.max(fileMarkSide, uploadDetailHeight)
const uploadRowHeight =
  design.dialogPadding * 2 + uploadBorderWidth * 2 + uploadRowContentHeight
// Card content on the narrow grid, before the frame scales it.
const narrowCardContentWidth = 220
const uploadCardPictureWidth = narrowCardContentWidth
const uploadCardPictureHeight =
  uploadZoneHeight + design.dialogGap + uploadRowHeight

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
