import { ShowMore } from 'touchmade/show-more'
import {
  changesSetting,
  createPlayground,
} from '@/docs/playground-section/playground'
import copy from './words.json'

const looks = {
  review: { width: 280 },
}

export const showMorePlayground = createPlayground({
  control: ShowMore,
  apiRows: copy.api,
  importsByPath: { 'touchmade/show-more': { ShowMore } },
  start: (
    <ShowMore
      lines={2}
      open={false}
      style={looks.review}
      onOpenChange={changesSetting('open')}
    >
      {copy.linesWords}
    </ShowMore>
  ),
  leavesOut: ['height', 'defaultOpen', 'fadeColor'],
  kinds: {
    children: { type: 'words' },
    lines: { type: 'number', least: 1, most: 6, step: 1 },
  },
})
