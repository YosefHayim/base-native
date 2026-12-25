import { MarketingTeamSections } from 'base-native/marketing-team-sections'

import copy from '@/copy/marketing-team-sections.json'

import { FittedSample } from './sample-frame'

export function MarketingTeamSectionsSample() {
  const shownMembers = copy.members.slice(0, 2).map(withoutPhoto)
  const teamCopy = {
    ...copy,
    heroImageAddress: null,
    members: shownMembers,
    title: copy.sectionTitle,
  }

  return (
    <FittedSample sampleHeight={teamSampleHeight} sampleWidth={teamSampleWidth}>
      <MarketingTeamSections
        copy={teamCopy}
        entrance="none"
        variant="simple03"
      />
    </FittedSample>
  )
}

function withoutPhoto(member: (typeof copy.members)[number]) {
  return { ...member, imageAddress: null }
}

const teamSampleWidth = 480
const teamSampleHeight = 394
