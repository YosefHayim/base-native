import { MarketingContentSection } from 'base-native/marketing-content-rich-text-sections'

import copy from '@/copy/marketing-content-rich-text-sections.json'

import { createPlayground } from '../playground-section/playground'

const guide = copy.samples.richText01.content
const shownBlocks = guide.blocks.slice(0, 2)
const article = { ...guide, blocks: shownBlocks }

export const marketingContentRichTextSectionsPlayground = createPlayground({
  control: MarketingContentSection,
  apiRows: copy.api,
  importsByPath: {
    'base-native/marketing-content-rich-text-sections': {
      MarketingContentSection,
    },
  },
  start: <MarketingContentSection layout="simple01" content={article} />,
  isWide: true,
})
