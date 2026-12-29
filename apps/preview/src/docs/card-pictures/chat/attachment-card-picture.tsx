import {
  Attachment,
  AttachmentContent,
  AttachmentDescription,
  AttachmentMedia,
  AttachmentTitle,
} from 'touchmade/attachment'
import { FileIcon } from 'touchmade/file-icon'

import copy from '@/copy/attachment.json'

export function AttachmentCardPicture() {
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
