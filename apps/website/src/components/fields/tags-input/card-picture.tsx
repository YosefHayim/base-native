import { TagsInput } from 'touchmade/tags-input'

import copy from './words.json'

export function TagsInputCardPicture() {
  return (
    <TagsInput
      defaultValue={copy.showcaseTags}
      entrance="none"
      label={copy.showcaseLabel}
    />
  )
}
