import { MarketingBlogSections } from 'base-native/marketing-blog-sections'

import copy from '@/copy/marketing-blog-sections.json'

import { FittedSample } from './sample-frame'

export function MarketingBlogSectionsSample() {
  const leadPosts = copy.section.posts.slice(0, 1)
  const shortCopy = { ...copy.section, posts: leadPosts }

  return (
    <FittedSample sampleHeight={blogSampleHeight} sampleWidth={blogSampleWidth}>
      <MarketingBlogSections
        copy={shortCopy}
        design="simple03"
        entrance="none"
      />
    </FittedSample>
  )
}

const blogSampleWidth = 460
const blogSampleHeight = 346
