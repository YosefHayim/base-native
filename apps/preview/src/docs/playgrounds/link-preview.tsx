import { LinkPreview } from 'touchmade/link-preview'

import copy from '@/copy/link-preview.json'

import { createPlayground } from '../playground-section/playground'

const cardWidth = { width: 300 }

export const linkPreviewPlayground = createPlayground({
  control: LinkPreview,
  apiRows: copy.api,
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
