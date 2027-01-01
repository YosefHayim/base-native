import { Icon } from 'touchmade/icon'
import { SearchBar } from 'touchmade/search-bar'

import copy from '@/copy/icon.json'

import { createPlayground } from '@/docs/playground-section/playground'

export const iconPlayground = createPlayground({
  control: Icon,
  apiRows: copy.api,
  otherKitParts: [SearchBar],
  importsByPath: { 'touchmade/icon': { Icon } },
  start: <Icon name="home" width={48} height={48} strokeWidth={1.5} />,
  kinds: {
    name: {
      type: 'choice',
      choices: [
        'home',
        'search',
        'bell',
        'heart',
        'calendar',
        'person',
        'camera',
        'bag',
        'send',
        'spark',
      ],
    },
    color: {
      type: 'choice',
      choices: ['foreground', 'mutedForeground', 'primary', 'destructive'],
    },
    width: { type: 'number', least: 16, most: 96, step: 4 },
    height: { type: 'number', least: 16, most: 96, step: 4 },
    strokeWidth: { type: 'number', least: 0.5, most: 3.5, step: 0.125 },
  },
})
