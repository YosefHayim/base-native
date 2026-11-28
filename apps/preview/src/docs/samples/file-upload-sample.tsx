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
const SYSTEM_LINE_EXTRA = 3
const labelLineHeight = theme.labelSize + SYSTEM_LINE_EXTRA

const UPLOAD_ZONE_LINE_COUNT = 2
const UPLOAD_DETAIL_LINE_COUNT = 3
const UPLOAD_DETAIL_GAP_COUNT = 3
const fileMarkSide = readFileIconSide('s')
const uploadZoneHeight =
  theme.dialogPadding * 2 +
  1 * 2 +
  labelLineHeight * UPLOAD_ZONE_LINE_COUNT +
  theme.captionGap
const uploadTrackHeight = theme.captionGap
const uploadDetailHeight =
  labelLineHeight * UPLOAD_DETAIL_LINE_COUNT +
  theme.captionGap * UPLOAD_DETAIL_GAP_COUNT +
  uploadTrackHeight
const uploadRowContentHeight = Math.max(fileMarkSide, uploadDetailHeight)
const uploadRowHeight = theme.dialogPadding * 2 + 1 * 2 + uploadRowContentHeight
// Card content on the narrow grid, before the frame scales it.

const uploadSampleWidth = 220
const uploadSampleHeight = uploadZoneHeight + theme.dialogGap + uploadRowHeight

function leaveUploadPress() {}

const notesFile = {
  id: 'notes',
  name: copy.notes,
  kind: 'pdf',
  byteCount: 24576,
  progress: 40,
  status: 'uploading',
  statusLabel: copy.uploading,
} satisfies UploadFile

const notesUpload = [notesFile] satisfies readonly UploadFile[]
