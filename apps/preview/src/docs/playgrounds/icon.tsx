import { Icon } from 'base-native/icon'

import copy from '@/copy/icon.json'

import { createPlayground } from '../playground-section/playground'

export const iconPlayground = createPlayground({
  control: Icon,
  apiRows: copy.api,
  importsByPath: { 'base-native/icon': { Icon } },
  start: <Icon name="search" width={32} height={32} />,
  kinds: {
    name: {
      type: 'choice',
      choices: ['search', 'check', 'close', 'plus', 'info', 'warning', 'menu'],
    },
    color: {
      type: 'choice',
      choices: ['foreground', 'mutedForeground', 'primary', 'destructive'],
    },
    width: { type: 'number', least: 16, most: 96, step: 4 },
    height: { type: 'number', least: 16, most: 96, step: 4 },
  },
})
