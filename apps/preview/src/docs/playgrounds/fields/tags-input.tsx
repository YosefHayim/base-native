import { Tag } from 'touchmade/tag'
import { TagsInput } from 'touchmade/tags-input'

import copy from '@/copy/tags-input.json'

import { createPlayground } from '@/docs/playground-section/playground'

const stageWidth = { width: 300, maxWidth: '100%' } as const

export const tagsInputPlayground = createPlayground({
  control: TagsInput,
  apiRows: copy.api,
  otherKitParts: [Tag],
  importsByPath: { 'touchmade/tags-input': { TagsInput } },
  start: (
    <TagsInput
      label={copy.showcaseLabel}
      defaultValue={copy.showcaseTags}
      placeholder={copy.showcasePlaceholder}
      maxTags={6}
      style={stageWidth}
    />
  ),
  kinds: { maxTags: { type: 'number', least: 2, most: 10, step: 1 } },
})
