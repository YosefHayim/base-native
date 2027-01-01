import { Tag } from 'touchmade/tag'

import copy from './words.json'

export function TagCardPicture() {
  function handleTagClose() {}

  return <Tag entrance="none" label={copy.design} onRemove={handleTagClose} />
}
