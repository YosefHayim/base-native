import { Tag } from 'base-native/tag'

import copy from '@/copy/tag.json'

import { createPlayground } from '../playground-section/playground'

function handleClose() {}

export const tagPlayground = createPlayground({
  control: Tag,
  apiRows: copy.api,
  importsByPath: { 'base-native/tag': { Tag } },
  start: <Tag label={copy.design} onClose={handleClose} />,
})
