import { Image } from 'react-native'
import { ImageComparison } from 'touchmade/image-comparison'
import { Tabs, TabsList, TabsTrigger } from 'touchmade/tabs'

import copy from '@/copy/image-comparison.json'

import {
  changesSetting,
  createPlayground,
} from '@/docs/playground-section/playground'

const comparisonSize = { width: 320, maxWidth: '100%' } as const
const photoSize = { width: '100%', aspectRatio: 1.6 } as const

export const imageComparisonPlayground = createPlayground({
  control: ImageComparison,
  apiRows: copy.api,
  otherKitParts: [Tabs, TabsList, TabsTrigger],
  importsByPath: {
    'touchmade/image-comparison': { ImageComparison },
    'react-native': { Image },
  },
  start: (
    <ImageComparison
      after={
        <Image
          source={{ uri: copy.showcase.edits[0]?.address }}
          style={photoSize}
        />
      }
      afterLabel={copy.afterLabel}
      before={
        <Image source={{ uri: copy.showcase.original }} style={photoSize} />
      }
      beforeLabel={copy.beforeLabel}
      label={copy.showcase.label}
      value={50}
      onValueChange={changesSetting('value')}
      step={5}
      style={comparisonSize}
    />
  ),
  leavesOut: ['defaultValue'],
  kinds: { step: { type: 'number', least: 1, most: 25, step: 1 } },
})
