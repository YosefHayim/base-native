import { createLateParts } from '@/docs/window/late-parts'

import { type AppScreenId, screenLoaders } from './screen-loaders'
import type { AppScreenProps } from './story'

export const loadedScreens = createLateParts<AppScreenId, AppScreenProps>(
  function loadScreen(id) {
    return screenLoaders[id]()
  },
)
