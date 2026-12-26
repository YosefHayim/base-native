import { ThumbMenu } from 'base-native/thumb-menu'

import copy from '@/copy/thumb-menu.json'

import { createPlayground } from '../playground-section/playground'

export const thumbMenuPlayground = createPlayground({
  control: ThumbMenu,
  apiRows: copy.api,
  importsByPath: {
    'base-native/thumb-menu': { ThumbMenu },
  },
  start: <ThumbMenu />,
})
