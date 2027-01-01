import { Bubble, BubbleContent } from 'touchmade/bubble'
import { ChatInput } from 'touchmade/chat-input'
import { LinkPreview } from 'touchmade/link-preview'
import { createPlayground } from '@/docs/playground-section/playground'
import copy from './words.json'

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
      busy={false}
      style={cardWidth}
      title={copy.plainTitle}
      url={copy.plainUrl}
    />
  ),
})
