import {
  Attachment,
  AttachmentContent,
  AttachmentDescription,
  AttachmentMedia,
  AttachmentTitle,
} from 'base-native/attachment'
import { FileIcon } from 'base-native/file-icon'

import copy from '@/copy/attachment.json'

export function AttachmentSample() {
  return (
    <Attachment entrance="none">
      <AttachmentMedia>
        <FileIcon entrance="none" kind="pdf" />
      </AttachmentMedia>

      <AttachmentContent>
        <AttachmentTitle>{copy.doneTitle}</AttachmentTitle>
        <AttachmentDescription>{copy.doneDescription}</AttachmentDescription>
      </AttachmentContent>
    </Attachment>
  )
}
