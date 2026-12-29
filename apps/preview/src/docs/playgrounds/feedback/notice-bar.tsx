import { NoticeBar } from 'touchmade/notice-bar'

import copy from '@/copy/notice-bar.json'

import { createPlayground } from '@/docs/playground-section/playground'

export const noticeBarPlayground = createPlayground({
  control: NoticeBar,
  apiRows: copy.api,
  importsByPath: { 'touchmade/notice-bar': { NoticeBar } },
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
