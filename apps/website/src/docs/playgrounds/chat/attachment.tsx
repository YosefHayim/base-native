import {
  Attachment,
  AttachmentContent,
  AttachmentDescription,
  AttachmentMedia,
  AttachmentTitle,
} from 'touchmade/attachment'
import { Bubble, BubbleContent } from 'touchmade/bubble'
import { FileIcon } from 'touchmade/file-icon'

import copy from '@/copy/attachment.json'

import { createPlayground } from '@/docs/playground-section/playground'

const wideFrame = { width: 280, maxWidth: '100%' } as const

export const attachmentPlayground = createPlayground({
  control: Attachment,
  apiRows: copy.api,
  otherKitParts: [Bubble, BubbleContent],
  importsByPath: {
    'touchmade/attachment': {
      Attachment,
      AttachmentContent,
      AttachmentDescription,
      AttachmentMedia,
      AttachmentTitle,
    },
    'touchmade/file-icon': { FileIcon },
  },
  start: (
    <Attachment style={wideFrame}>
      <AttachmentMedia>
        <FileIcon kind="pdf" />
      </AttachmentMedia>
      <AttachmentContent>
        <AttachmentTitle>{copy.showcaseFile}</AttachmentTitle>
        <AttachmentDescription>{copy.showcaseSize}</AttachmentDescription>
      </AttachmentContent>
    </Attachment>
  ),
})
