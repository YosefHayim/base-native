import { BrandIcon } from 'base-native/brand-icon'

import copy from '@/copy/brand-icon.json'

import { createPlayground } from '../playground-section/playground'

export const brandIconPlayground = createPlayground({
  control: BrandIcon,
  apiRows: copy.api,
  importsByPath: { 'base-native/brand-icon': { BrandIcon } },
  start: <BrandIcon name="google" width={48} height={48} />,
  kinds: {
    name: {
      type: 'choice',
      choices: [
        'google',
        'apple',
        'github',
        'figma',
        'slack',
        'notion',
        'discord',
        'spotify',
      ],
    },
    width: { type: 'number', least: 16, most: 96, step: 8 },
    height: { type: 'number', least: 16, most: 96, step: 8 },
  },
})
