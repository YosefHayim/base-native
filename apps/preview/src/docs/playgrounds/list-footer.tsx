import { ListFooter } from 'base-native/list-footer'

import copy from '@/copy/list-footer.json'

import {
  changesSettingTo,
  createPlayground,
} from '../playground-section/playground'

const loadMore = changesSettingTo('status', 'loading', 'handleLoadMore')
const tryAgain = changesSettingTo('status', 'loading', 'handleRetry')

export const listFooterPlayground = createPlayground({
  control: ListFooter,
  apiRows: copy.api,
  importsByPath: { 'base-native/list-footer': { ListFooter } },
  start: <ListFooter status="idle" onLoadMore={loadMore} onRetry={tryAgain} />,
  dataTypes: { status: 'ListFooterStatus' },
})
