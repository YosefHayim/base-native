import { Tag } from 'touchmade/tag'

import copy from '@/copy/tag.json'

export function TagSample() {
  function handleTagClose() {}

  return <Tag entrance="none" label={copy.design} onRemove={handleTagClose} />
}
