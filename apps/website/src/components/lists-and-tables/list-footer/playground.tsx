import { ListFooter } from 'touchmade/list-footer'
import {
  changesSettingTo,
  createPlayground,
} from '@/docs/playground-section/playground'
import copy from './words.json'

const loadMore = changesSettingTo('status', 'loading', 'handleLoadMore')
const tryAgain = changesSettingTo('status', 'loading', 'handleRetry')

export const listFooterPlayground = createPlayground({
  control: ListFooter,
  apiRows: copy.api,
  importsByPath: { 'touchmade/list-footer': { ListFooter } },
  start: <ListFooter status="idle" onLoadMore={loadMore} onRetry={tryAgain} />,
  dataTypes: { status: 'ListFooterStatus' },
})
