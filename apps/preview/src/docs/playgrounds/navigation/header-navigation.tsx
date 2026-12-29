import { HeaderNavigation } from 'touchmade/header-navigation'

import copy from '@/copy/header-navigation.json'

import { createPlayground } from '@/docs/playground-section/playground'

const linkNames = [copy.showcaseRides, copy.showcaseMembers]

const sublinkNames = [
  copy.showcaseUpcoming,
  copy.showcasePast,
  copy.showcaseRiders,
  copy.showcaseLeaders,
]

export const headerNavigationPlayground = createPlayground({
  control: HeaderNavigation,
  apiRows: copy.api,
  importsByPath: { 'touchmade/header-navigation': { HeaderNavigation } },
  start: (
    <HeaderNavigation
      closeMenuLabel={copy.closeMenu}
      currentCaption={copy.currentCaption}
      links={[
        {
          name: copy.showcaseRides,
          sublinks: [copy.showcaseUpcoming, copy.showcasePast],
        },
        {
          name: copy.showcaseMembers,
          sublinks: [copy.showcaseRiders, copy.showcaseLeaders],
        },
      ]}
      menuLabel={copy.menu}
      primaryAction={copy.showcaseNew}
      productName={copy.showcaseName}
      secondaryAction={copy.invite}
      layout="dualTier"
    />
  ),
  leavesOut: ['value', 'sublink'],
  kinds: {
    defaultValue: { type: 'choice', choices: linkNames },
    defaultSublink: { type: 'choice', choices: sublinkNames },
  },
  isWide: true,
})
