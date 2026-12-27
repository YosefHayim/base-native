import {
  Attachment,
  AttachmentContent,
  AttachmentDescription,
  AttachmentMedia,
  AttachmentTitle,
} from 'base-native/attachment'
import { FileIcon } from 'base-native/file-icon'

import copy from '@/copy/attachment.json'

import { createPlayground } from '../playground-section/playground'

const wideFrame = { width: 280, maxWidth: '100%' } as const

export const attachmentPlayground = createPlayground({
  control: Attachment,
  apiRows: copy.api,
  importsByPath: {
    'base-native/attachment': {
      Attachment,
      AttachmentContent,
      AttachmentDescription,
      AttachmentMedia,
      AttachmentTitle,
    },
    'base-native/file-icon': { FileIcon },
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
