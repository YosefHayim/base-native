import { Tag } from 'base-native/tag'

import copy from '@/copy/tag.json'

export function TagSample() {
  function handleTagClose() {}

  return <Tag entrance="none" label={copy.design} onClose={handleTagClose} />
}
