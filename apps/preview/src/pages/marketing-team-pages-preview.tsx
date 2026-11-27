import {
  type MarketingTeamPage,
  MarketingTeamScreen,
} from 'base-native/marketing-team-pages'

import copy from '@/copy/marketing-team-pages.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

const samplePages: readonly MarketingTeamPage[] = [
  'simpleGrid',
  'directoryRows',
  'profileCards',
  'glassCards',
  'imageCollage',
  'splitStory',
  'spotlight',
  'hiringBoard',
  'compactStrip',
  'brandShowcase',
]

function showSample(page: MarketingTeamPage) {
  const label = copy.sampleLabels[page]

  return (
    <SampleCase key={page} api={label.api} name={label.name} span="full">
      <MarketingTeamScreen copy={copy} page={page} />
    </SampleCase>
  )
}

export function MarketingTeamPagesPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.sampleGroupNote} title={copy.sampleGroupTitle}>
        {samplePages.map(showSample)}
      </SampleGroup>
    </SampleBoard>
  )
}
