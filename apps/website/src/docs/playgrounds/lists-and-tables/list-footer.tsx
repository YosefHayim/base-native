import { ListFooter } from 'touchmade/list-footer'

import copy from '@/copy/list-footer.json'

import {
  changesSettingTo,
  createPlayground,
} from '@/docs/playground-section/playground'

const loadMore = changesSettingTo('status', 'loading', 'handleLoadMore')
const tryAgain = changesSettingTo('status', 'loading', 'handleRetry')

export const listFooterPlayground = createPlayground({
  control: ListFooter,
  apiRows: copy.api,
  importsByPath: { 'touchmade/list-footer': { ListFooter } },
  start: <ListFooter status="idle" onLoadMore={loadMore} onRetry={tryAgain} />,
  dataTypes: { status: 'ListFooterStatus' },
})
