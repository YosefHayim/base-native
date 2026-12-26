import { NoticeBar } from 'base-native/notice-bar'

import copy from '@/copy/notice-bar.json'

import { createPlayground } from '../playground-section/playground'

export const noticeBarPlayground = createPlayground({
  control: NoticeBar,
  apiRows: copy.api,
  importsByPath: { 'base-native/notice-bar': { NoticeBar } },
  start: (
    <NoticeBar
      closeLabel={copy.closeLabel}
      message={copy.warningMessage}
      variant="warning"
    />
  ),
  kinds: { closeLabel: { type: 'words' } },
  isWide: true,
})
