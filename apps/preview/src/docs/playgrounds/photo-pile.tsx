import { PhotoPile } from 'base-native/photo-pile'

import copy from '@/copy/photo-pile.json'

import { createPlayground } from '../playground-section/playground'

// Three tiny drawn pictures. Your app gives its photos' own addresses.
const HILLS =
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 10 12'><path fill='lightblue' d='M0 0h10v12H0z'/><path fill='seagreen' d='M0 8l4-4 6 5v3H0z'/></svg>"
const SEA =
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 10 12'><path fill='peachpuff' d='M0 0h10v12H0z'/><circle fill='oldlace' cx='7' cy='4' r='1.5'/><path fill='steelblue' d='M0 7h10v5H0z'/></svg>"
const NIGHT =
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 10 12'><path fill='midnightblue' d='M0 0h10v12H0z'/><circle fill='khaki' cx='5' cy='3' r='1'/><path fill='darkslategray' d='M0 4l4 4v4H0zM10 3L6 8v4h4z'/></svg>"

export const photoPilePlayground = createPlayground({
  control: PhotoPile,
  apiRows: copy.api,
  importsByPath: {
    'base-native/photo-pile': { PhotoPile },
  },
  start: (
    <PhotoPile
      description={copy.tripDates}
      items={[
        { id: 'hills', label: 'Levada walk', source: { uri: HILLS } },
        { id: 'night', label: 'Rua de Santa Maria', source: { uri: NIGHT } },
        { id: 'sea', label: 'Funchal harbour', source: { uri: SEA } },
      ]}
      label={copy.tripName}
    />
  ),
  leavesOut: ['value', 'defaultValue'],
})
