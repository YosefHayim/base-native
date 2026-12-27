import { DetailList } from 'base-native/detail-list'

import copy from '@/copy/detail-list.json'

import { createPlayground } from '../playground-section/playground'

const listWidth = { width: 280 }

export const detailListPlayground = createPlayground({
  control: DetailList,
  apiRows: copy.api,
  importsByPath: {
    'base-native/detail-list': { DetailList },
  },
  start: (
    <DetailList details={copy.contactDetails.slice(1, 5)} style={listWidth} />
  ),
  dataTypes: { details: 'Detail[]' },
})
