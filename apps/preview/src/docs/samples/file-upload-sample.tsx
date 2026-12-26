import { readFileIconSide } from 'base-native/file-icon'
import { FileUpload, type UploadFile } from 'base-native/file-upload'
import { theme } from 'base-native/theme'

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

// The control sets a font size and no line height. The system font adds 3.
const systemLineExtra = 3
const labelLineHeight = theme.labelSize + systemLineExtra
const uploadBorderWidth = 1
const uploadZoneLineCount = 2
const uploadDetailLineCount = 3
const uploadDetailGapCount = 3
const fileMarkSide = readFileIconSide('sm')
const uploadZoneHeight =
  theme.dialogPadding * 2 +
  uploadBorderWidth * 2 +
  labelLineHeight * uploadZoneLineCount +
  theme.captionGap
const uploadTrackHeight = theme.captionGap
const uploadDetailHeight =
  labelLineHeight * uploadDetailLineCount +
  theme.captionGap * uploadDetailGapCount +
  uploadTrackHeight
const uploadRowContentHeight = Math.max(fileMarkSide, uploadDetailHeight)
const uploadRowHeight =
  theme.dialogPadding * 2 + uploadBorderWidth * 2 + uploadRowContentHeight
// Card content on the narrow grid, before the frame scales it.
const narrowCardContentWidth = 220
const uploadSampleWidth = narrowCardContentWidth
const uploadSampleHeight = uploadZoneHeight + theme.dialogGap + uploadRowHeight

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
