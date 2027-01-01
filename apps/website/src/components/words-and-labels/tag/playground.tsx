import { Tag } from 'touchmade/tag'
import { createPlayground } from '@/docs/playground-section/playground'
import copy from './words.json'

function handleClose() {}

export const tagPlayground = createPlayground({
  control: Tag,
  apiRows: copy.api,
  importsByPath: { 'touchmade/tag': { Tag } },
  start: <Tag label={copy.design} onRemove={handleClose} />,
})
