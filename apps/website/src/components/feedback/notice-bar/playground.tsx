import { NoticeBar } from 'touchmade/notice-bar'
import { createPlayground } from '@/docs/playground-section/playground'
import copy from './words.json'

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
