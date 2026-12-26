import { MarketingTeamSections } from 'base-native/marketing-team-sections'

import copy from '@/copy/marketing-team-sections.json'

import { createPlayground } from '../playground-section/playground'

const controlRows = copy.api.filter(function isAProp(row) {
  return row.name.includes('.') == false
})

const teamCopy = {
  eyebrow: copy.showcase.eyebrow,
  title: copy.showcase.title,
  description: copy.showcase.description,
  primaryAction: copy.showcase.primaryAction,
  secondaryAction: copy.showcase.secondaryAction,
  profileAction: copy.showcase.profileAction,
  heroImageAddress: copy.showcase.heroImageAddress,
  heroImageLabel: copy.showcase.heroImageLabel,
  heroInitials: copy.showcase.heroInitials,
  members: copy.showcase.members,
}

export const marketingTeamSectionsPlayground = createPlayground({
  control: MarketingTeamSections,
  apiRows: controlRows,
  importsByPath: {
    'base-native/marketing-team-sections': { MarketingTeamSections },
  },
  start: <MarketingTeamSections copy={teamCopy} layout="simple01" />,
  isWide: true,
})
