import {
  type MarketingHeaderAction,
  type MarketingHeaderAlignment,
  type MarketingHeaderContent,
  type MarketingHeaderEmail,
  type MarketingHeaderLink,
  type MarketingHeaderSearch,
  MarketingHeaderSection,
  type MarketingHeaderTab,
  type MarketingHeaderTone,
} from 'base-native/marketing-header-sections'
import { StyleSheet, View } from 'react-native'

import copy from '@/copy/marketing-header-sections.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

const ALIGNMENTS: readonly MarketingHeaderAlignment[] = [
  'center',
  'left',
  'spaceBetween',
]
const CONTENTS: readonly MarketingHeaderContent[] = [
  'none',
  'buttons',
  'tabs',
  'search',
  'email',
]
const TONES: readonly MarketingHeaderTone[] = ['default', 'brand']

const headerLinks: readonly MarketingHeaderLink[] = [
  { id: 'product', label: copy.linkProduct },
  { id: 'solutions', label: copy.linkSolutions },
  { id: 'resources', label: copy.linkResources },
  { id: 'pricing', label: copy.linkPricing },
]

const headerActions: readonly MarketingHeaderAction[] = [
  { id: 'signIn', label: copy.actionSignIn },
  { id: 'start', label: copy.actionStart, isPrimary: true },
]

const headerTabs: readonly MarketingHeaderTab[] = [
  { id: 'overview', label: copy.tabOverview },
  { id: 'features', label: copy.tabFeatures },
  { id: 'stories', label: copy.tabStories },
]

const headerSearch: MarketingHeaderSearch = {
  label: copy.searchLabel,
  placeholder: copy.searchPlaceholder,
}

const headerEmail: MarketingHeaderEmail = {
  actionLabel: copy.emailAction,
  confirmation: copy.emailConfirmation,
  label: copy.emailLabel,
  placeholder: copy.emailPlaceholder,
}

interface HeaderSectionSample {
  alignment: MarketingHeaderAlignment
  content: MarketingHeaderContent
  tone: MarketingHeaderTone
}

function readSamples(content: MarketingHeaderContent): HeaderSectionSample[] {
  const samples: HeaderSectionSample[] = []

  for (const alignment of ALIGNMENTS) {
    for (const tone of TONES) {
      samples.push({ alignment, content, tone })
    }
  }

  return samples
}

function showHeaderSample(sample: HeaderSectionSample) {
  const alignmentWords = copy.alignments[sample.alignment]
  const contentWords = copy.contents[sample.content]
  const toneWords = copy.tones[sample.tone]

  return (
    <SampleCase
      key={`${sample.alignment}-${sample.content}-${sample.tone}`}
      api={`${alignmentWords.api} ${contentWords.api} ${toneWords.api}`}
      name={`${alignmentWords.label} / ${contentWords.label} / ${toneWords.label}`}
      span="full"
    >
      <View style={looks.fill}>
        <MarketingHeaderSection
          actions={sample.content == 'buttons' ? headerActions : []}
          alignment={sample.alignment}
          content={sample.content}
          email={sample.content == 'email' ? headerEmail : null}
          entrance="none"
          links={headerLinks}
          search={sample.content == 'search' ? headerSearch : null}
          tabs={sample.content == 'tabs' ? headerTabs : []}
          tone={sample.tone}
          wordmark={copy.wordmark}
        />
      </View>
    </SampleCase>
  )
}

function showContentGroup(content: MarketingHeaderContent) {
  const words = copy.contents[content]

  return (
    <SampleGroup key={content} note={words.note} title={words.label}>
      {readSamples(content).map(showHeaderSample)}
    </SampleGroup>
  )
}

export function MarketingHeaderSectionsPreview() {
  return <SampleBoard>{CONTENTS.map(showContentGroup)}</SampleBoard>
}

const looks = StyleSheet.create({
  fill: {
    alignSelf: 'stretch',
    width: '100%',
  },
})
