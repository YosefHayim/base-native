import { Badge } from 'touchmade/badge'
import { DetailList } from 'touchmade/detail-list'

import copy from '@/copy/detail-list.json'

import { createPlayground } from '@/docs/playground-section/playground'

const listWidth = { width: 280 }

export const detailListPlayground = createPlayground({
  control: DetailList,
  apiRows: copy.api,
  otherKitParts: [Badge],
  importsByPath: {
    'touchmade/detail-list': { DetailList },
  },
  start: (
    <DetailList details={copy.contactDetails.slice(1, 5)} style={listWidth} />
  ),
  dataTypes: { details: 'Detail[]' },
})
