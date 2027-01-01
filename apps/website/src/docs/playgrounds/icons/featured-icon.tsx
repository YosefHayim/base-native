import { FeaturedIcon } from 'touchmade/featured-icon'
import { Icon } from 'touchmade/icon'

import copy from '@/copy/featured-icon.json'

import { createPlayground } from '@/docs/playground-section/playground'

export const featuredIconPlayground = createPlayground({
  control: FeaturedIcon,
  apiRows: copy.api,
  importsByPath: {
    'touchmade/featured-icon': { FeaturedIcon },
    'touchmade/icon': { Icon },
  },
  start: (
    <FeaturedIcon>
      <Icon color="mutedForeground" name="check" />
    </FeaturedIcon>
  ),
})
