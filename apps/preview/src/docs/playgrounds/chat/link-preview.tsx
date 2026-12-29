import { Bubble, BubbleContent } from 'touchmade/bubble'
import { ChatInput } from 'touchmade/chat-input'
import { LinkPreview } from 'touchmade/link-preview'

import copy from '@/copy/link-preview.json'

import { createPlayground } from '@/docs/playground-section/playground'

const cardWidth = { width: 300 }

export const linkPreviewPlayground = createPlayground({
  control: LinkPreview,
  apiRows: copy.api,
  otherKitParts: [Bubble, BubbleContent, ChatInput],
  importsByPath: { 'touchmade/link-preview': { LinkPreview } },
  start: (
    <LinkPreview
      description={copy.plainDescription}
      layout="wide"
      loading={false}
      style={cardWidth}
      title={copy.plainTitle}
      url={copy.plainUrl}
    />
  ),
})
