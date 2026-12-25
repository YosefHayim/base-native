import { MarketingHeaderNavigation } from 'base-native/marketing-header-navigations'

import copy from '@/copy/marketing-header-navigations.json'

import { FittedSample } from './sample-frame'

export function MarketingHeaderNavigationsSample() {
  return (
    <FittedSample
      sampleHeight={navigationSampleHeight}
      sampleWidth={navigationSampleWidth}
    >
      <MarketingHeaderNavigation
        brand={copy.brand}
        design="twoColumn"
        entrance="none"
        groups={menuGroups}
        links={menuLinks}
        primaryAction={copy.startFree}
        secondaryAction={copy.signIn}
      />
    </FittedSample>
  )
}

const menuLinks = [copy.productLink, copy.resourcesLink]

const menuGroups = [
  {
    heading: copy.workspaceHeading,
    links: [
      { description: copy.overviewDescription, name: 'Overview' },
      { description: copy.projectsDescription, name: 'Projects' },
    ],
    name: copy.productLink,
  },
  {
    heading: copy.teamsHeading,
    links: [
      { description: copy.designDescription, name: 'Design' },
      { description: copy.engineeringDescription, name: 'Engineering' },
    ],
    name: copy.productLink,
  },
]

const navigationSampleWidth = 480
const navigationSampleHeight = 240
