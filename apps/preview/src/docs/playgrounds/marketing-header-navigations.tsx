import { MarketingHeaderNavigation } from 'base-native/marketing-header-navigations'

import copy from '@/copy/marketing-header-navigations.json'

import { createPlayground } from '../playground-section/playground'

const menu = copy.showcase

export const marketingHeaderNavigationsPlayground = createPlayground({
  control: MarketingHeaderNavigation,
  apiRows: copy.api,
  importsByPath: {
    'base-native/marketing-header-navigations': { MarketingHeaderNavigation },
  },
  start: (
    <MarketingHeaderNavigation
      layout="twoColumn"
      brand={menu.brand}
      links={menu.links}
      primaryAction={menu.primaryAction}
      secondaryAction={menu.secondaryAction}
      groups={menu.groups}
    />
  ),
  // The other layouts each need their own footer, sidebar, feature or posts.
  kinds: {
    layout: {
      type: 'choice',
      choices: [
        'dropdownWide',
        'twoColumn',
        'threeColumn',
        'fourColumn',
        'floating',
        'slim',
      ],
    },
  },
  isWide: true,
})
