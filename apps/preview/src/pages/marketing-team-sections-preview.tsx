import {
  MarketingTeamSections,
  type MarketingTeamVariant,
} from 'base-native/marketing-team-sections'
import { StyleSheet, View } from 'react-native'
import copy from '@/copy/marketing-team-sections.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

interface TeamSample {
  api: string
  name: string
  variant: MarketingTeamVariant
}

const SIMPLE_SAMPLES: readonly TeamSample[] = [
  { api: copy.simple01Api, name: copy.simple01Name, variant: 'simple01' },
  { api: copy.simple02Api, name: copy.simple02Name, variant: 'simple02' },
  { api: copy.simple03Api, name: copy.simple03Name, variant: 'simple03' },
  { api: copy.simple04Api, name: copy.simple04Name, variant: 'simple04' },
]

const IMAGE_CARD_SAMPLES: readonly TeamSample[] = [
  {
    api: copy.imageCard01Api,
    name: copy.imageCard01Name,
    variant: 'imageCard01',
  },
  {
    api: copy.imageCard02Api,
    name: copy.imageCard02Name,
    variant: 'imageCard02',
  },
  {
    api: copy.imageCard03Api,
    name: copy.imageCard03Name,
    variant: 'imageCard03',
  },
  {
    api: copy.imageCard04Api,
    name: copy.imageCard04Name,
    variant: 'imageCard04',
  },
]

const GLASS_SAMPLES: readonly TeamSample[] = [
  { api: copy.glass01Api, name: copy.glass01Name, variant: 'glass01' },
  { api: copy.glass02Api, name: copy.glass02Name, variant: 'glass02' },
  { api: copy.glass03Api, name: copy.glass03Name, variant: 'glass03' },
  { api: copy.glass04Api, name: copy.glass04Name, variant: 'glass04' },
]

const COLLAGE_SAMPLES: readonly TeamSample[] = [
  { api: copy.collage01Api, name: copy.collage01Name, variant: 'collage01' },
  { api: copy.collage02Api, name: copy.collage02Name, variant: 'collage02' },
]

const MEMBERS_WITH_INITIALS = copy.members.map(function withoutPicture(member) {
  return { ...member, imageAddress: null }
})

const TEAM_COPY = {
  ...copy,
  title: copy.sectionTitle,
  heroImageAddress: null,
  members: MEMBERS_WITH_INITIALS,
}

function showTeamSample(sample: TeamSample) {
  return (
    <SampleCase
      api={sample.api}
      key={sample.variant}
      name={sample.name}
      span="full"
    >
      <View style={looks.fill}>
        <MarketingTeamSections
          copy={TEAM_COPY}
          entrance="none"
          variant={sample.variant}
        />
      </View>
    </SampleCase>
  )
}

export function MarketingTeamSectionsPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.simpleNote} title={copy.simpleTitle}>
        {SIMPLE_SAMPLES.map(showTeamSample)}
      </SampleGroup>

      <SampleGroup note={copy.imageCardNote} title={copy.imageCardTitle}>
        {IMAGE_CARD_SAMPLES.map(showTeamSample)}
      </SampleGroup>

      <SampleGroup note={copy.glassNote} title={copy.glassTitle}>
        {GLASS_SAMPLES.map(showTeamSample)}
      </SampleGroup>

      <SampleGroup note={copy.collageNote} title={copy.collageTitle}>
        {COLLAGE_SAMPLES.map(showTeamSample)}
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
