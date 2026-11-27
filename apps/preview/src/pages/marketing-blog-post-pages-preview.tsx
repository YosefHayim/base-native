import {
  type BlogPostLayout,
  MarketingBlogPost,
} from 'base-native/marketing-blog-post-pages'

import copy from '@/copy/marketing-blog-post-pages.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

interface BlogPostSample {
  api: string
  layout: BlogPostLayout
  name: string
}

const SAMPLES: readonly BlogPostSample[] = [
  {
    api: copy.samples.centered.api,
    layout: 'centered',
    name: copy.samples.centered.name,
  },
  {
    api: copy.samples.leftAligned.api,
    layout: 'leftAligned',
    name: copy.samples.leftAligned.name,
  },
  {
    api: copy.samples.heroSplit.api,
    layout: 'heroSplit',
    name: copy.samples.heroSplit.name,
  },
  {
    api: copy.samples.sidebar.api,
    layout: 'sidebar',
    name: copy.samples.sidebar.name,
  },
  {
    api: copy.samples.wideCover.api,
    layout: 'wideCover',
    name: copy.samples.wideCover.name,
  },
  {
    api: copy.samples.cardCover.api,
    layout: 'cardCover',
    name: copy.samples.cardCover.name,
  },
  {
    api: copy.samples.quoteLead.api,
    layout: 'quoteLead',
    name: copy.samples.quoteLead.name,
  },
  {
    api: copy.samples.minimal.api,
    layout: 'minimal',
    name: copy.samples.minimal.name,
  },
  {
    api: copy.samples.branded.api,
    layout: 'branded',
    name: copy.samples.branded.name,
  },
  {
    api: copy.samples.longForm.api,
    layout: 'longForm',
    name: copy.samples.longForm.name,
  },
]

function showBlogPostSample(sample: BlogPostSample) {
  return (
    <SampleCase
      api={sample.api}
      key={sample.layout}
      name={sample.name}
      span="full"
    >
      <MarketingBlogPost entrance="none" layout={sample.layout} words={copy} />
    </SampleCase>
  )
}

export function MarketingBlogPostPagesPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.casesNote} title={copy.casesTitle}>
        {SAMPLES.map(showBlogPostSample)}
      </SampleGroup>
    </SampleBoard>
  )
}
