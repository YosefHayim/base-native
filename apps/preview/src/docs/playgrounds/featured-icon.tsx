import { FeaturedIcon } from 'base-native/featured-icon'
import { Icon } from 'base-native/icon'

import copy from '@/copy/featured-icon.json'

import { createPlayground } from '../playground-section/playground'

export const featuredIconPlayground = createPlayground({
  control: FeaturedIcon,
  apiRows: copy.api,
  importsByPath: {
    'base-native/featured-icon': { FeaturedIcon },
    'base-native/icon': { Icon },
  },
  start: (
    <FeaturedIcon>
      <Icon color="mutedForeground" name="check" />
    </FeaturedIcon>
  ),
})
