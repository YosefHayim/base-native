import { PillPack } from 'base-native/pill-pack'

import copy from '@/copy/pill-pack.json'

import { createPlayground } from '../playground-section/playground'

export const pillPackPlayground = createPlayground({
  control: PillPack,
  apiRows: copy.api,
  importsByPath: {
    'base-native/pill-pack': { PillPack },
  },
  start: <PillPack />,
})
