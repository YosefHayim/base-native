import { Dot } from 'touchmade/dot'
import { Icon } from 'touchmade/icon'
import { Marker, MarkerContent, MarkerIcon } from 'touchmade/marker'
import { createPlayground } from '@/docs/playground-section/playground'
import copy from './words.json'

export const markerPlayground = createPlayground({
  control: Marker,
  apiRows: copy.api,
  otherKitParts: [Dot],
  importsByPath: {
    'touchmade/icon': { Icon },
    'touchmade/marker': { Marker, MarkerContent, MarkerIcon },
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
