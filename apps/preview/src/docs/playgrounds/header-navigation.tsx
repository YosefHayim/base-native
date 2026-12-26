import { HeaderNavigation } from 'base-native/header-navigation'

import copy from '@/copy/header-navigation.json'

import { createPlayground } from '../playground-section/playground'

export const headerNavigationPlayground = createPlayground({
  control: HeaderNavigation,
  apiRows: copy.api,
  importsByPath: { 'base-native/header-navigation': { HeaderNavigation } },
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
  isWide: true,
})
