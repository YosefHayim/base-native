import { Icon } from 'base-native/icon'
import { Marker, MarkerContent, MarkerIcon } from 'base-native/marker'

import copy from '@/copy/marker.json'

import { createPlayground } from '../playground-section/playground'

export const markerPlayground = createPlayground({
  control: Marker,
  apiRows: copy.api,
  importsByPath: {
    'base-native/icon': { Icon },
    'base-native/marker': { Marker, MarkerContent, MarkerIcon },
  },
  start: (
    <Marker>
      <MarkerIcon>
        <Icon color="mutedForeground" name="check" width={16} />
      </MarkerIcon>
      <MarkerContent>{copy.defaultLabel}</MarkerContent>
    </Marker>
  ),
})
