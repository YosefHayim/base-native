import { TagsInput } from 'base-native/tags-input'

import copy from '@/copy/tags-input.json'

export function TagsInputSample() {
  return (
    <TagsInput
      defaultValue={copy.showcaseTags}
      entrance="none"
      label={copy.showcaseLabel}
    />
  )
}
