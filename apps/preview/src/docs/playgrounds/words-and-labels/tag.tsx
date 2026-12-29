import { Tag } from 'touchmade/tag'

import copy from '@/copy/tag.json'

import { createPlayground } from '@/docs/playground-section/playground'

function handleClose() {}

export const tagPlayground = createPlayground({
  control: Tag,
  apiRows: copy.api,
  importsByPath: { 'touchmade/tag': { Tag } },
  start: <Tag label={copy.design} onRemove={handleClose} />,
})
