import {
  type MarketingBlogDesign,
  type MarketingBlogSectionCopy,
  MarketingBlogSections,
} from 'base-native/marketing-blog-sections'
import { StyleSheet, View } from 'react-native'
import copy from '@/copy/marketing-blog-sections.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

interface BlogSample {
  design: MarketingBlogDesign
  name: string
  api: string
}

const section = copy.section satisfies MarketingBlogSectionCopy

const FEATURED_SAMPLES: readonly BlogSample[] = [
  {
    api: copy.featured01Api,
    design: 'featuredPost01',
    name: copy.featured01Name,
  },
  {
    api: copy.featured02Api,
    design: 'featuredPost02',
    name: copy.featured02Name,
  },
  {
    api: copy.featured03Api,
    design: 'featuredPost03',
    name: copy.featured03Name,
  },
  {
    api: copy.featured04Api,
    design: 'featuredPost04',
    name: copy.featured04Name,
  },
]

const SIMPLE_SAMPLES: readonly BlogSample[] = [
  { api: copy.simple01Api, design: 'simple01', name: copy.simple01Name },
  { api: copy.simple02Api, design: 'simple02', name: copy.simple02Name },
  { api: copy.simple03Api, design: 'simple03', name: copy.simple03Name },
  { api: copy.simple04Api, design: 'simple04', name: copy.simple04Name },
  { api: copy.simple05Api, design: 'simple05', name: copy.simple05Name },
  { api: copy.simple06Api, design: 'simple06', name: copy.simple06Name },
]

const SIDEBAR_SAMPLES: readonly BlogSample[] = [
  { api: copy.sidebar01Api, design: 'sidebar01', name: copy.sidebar01Name },
  { api: copy.sidebar02Api, design: 'sidebar02', name: copy.sidebar02Name },
]

const ALTERNATIVE_SAMPLES: readonly BlogSample[] = [
  {
    api: copy.alternative01Api,
    design: 'alternative01',
    name: copy.alternative01Name,
  },
  {
    api: copy.alternative02Api,
    design: 'alternative02',
    name: copy.alternative02Name,
  },
  {
    api: copy.alternative03Api,
    design: 'alternative03',
    name: copy.alternative03Name,
  },
  {
    api: copy.alternative04Api,
    design: 'alternative04',
    name: copy.alternative04Name,
  },
]

const LEFT_SAMPLES: readonly BlogSample[] = [
  { api: copy.left01Api, design: 'leftAligned01', name: copy.left01Name },
  { api: copy.left02Api, design: 'leftAligned02', name: copy.left02Name },
]

const CENTERED_SAMPLES: readonly BlogSample[] = [
  { api: copy.centered01Api, design: 'centered01', name: copy.centered01Name },
  { api: copy.centered02Api, design: 'centered02', name: copy.centered02Name },
]

const SPLIT_SAMPLES: readonly BlogSample[] = [
  { api: copy.split01Api, design: 'split01', name: copy.split01Name },
  { api: copy.split02Api, design: 'split02', name: copy.split02Name },
]

const CAROUSEL_SAMPLES: readonly BlogSample[] = [
  {
    api: copy.carousel01Api,
    design: 'carousel01',
    name: copy.carousel01Name,
  },
  {
    api: copy.carousel02Api,
    design: 'carousel02',
    name: copy.carousel02Name,
  },
]

function showBlogSample(sample: BlogSample) {
  return (
    <SampleCase
      key={sample.design}
      api={sample.api}
      name={sample.name}
      span="full"
    >
      <View style={looks.fill}>
        <MarketingBlogSections
          copy={section}
          design={sample.design}
          entrance="none"
        />
      </View>
    </SampleCase>
  )
}

export function MarketingBlogSectionsPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.featuredNote} title={copy.featuredTitle}>
        {FEATURED_SAMPLES.map(showBlogSample)}
      </SampleGroup>

      <SampleGroup note={copy.simpleNote} title={copy.simpleTitle}>
        {SIMPLE_SAMPLES.map(showBlogSample)}
      </SampleGroup>

      <SampleGroup note={copy.sidebarNote} title={copy.sidebarTitle}>
        {SIDEBAR_SAMPLES.map(showBlogSample)}
      </SampleGroup>

      <SampleGroup note={copy.alternativeNote} title={copy.alternativeTitle}>
        {ALTERNATIVE_SAMPLES.map(showBlogSample)}
      </SampleGroup>

      <SampleGroup note={copy.leftNote} title={copy.leftTitle}>
        {LEFT_SAMPLES.map(showBlogSample)}
      </SampleGroup>

      <SampleGroup note={copy.centeredNote} title={copy.centeredTitle}>
        {CENTERED_SAMPLES.map(showBlogSample)}
      </SampleGroup>

      <SampleGroup note={copy.splitNote} title={copy.splitTitle}>
        {SPLIT_SAMPLES.map(showBlogSample)}
      </SampleGroup>

      <SampleGroup note={copy.carouselNote} title={copy.carouselTitle}>
        {CAROUSEL_SAMPLES.map(showBlogSample)}
      </SampleGroup>
    </SampleBoard>
  )
}

const looks = StyleSheet.create({
  fill: {
    alignSelf: 'stretch',
    width: '100%',
  },
})
