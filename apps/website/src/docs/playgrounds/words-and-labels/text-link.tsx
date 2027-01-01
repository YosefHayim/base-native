import { Text } from 'touchmade/text'
import { TextLink } from 'touchmade/text-link'

import copy from '@/copy/text-link.json'

import { createPlayground } from '@/docs/playground-section/playground'

export const textLinkPlayground = createPlayground({
  control: TextLink,
  apiRows: copy.api,
  otherKitParts: [Text],
  importsByPath: { 'touchmade/text-link': { TextLink } },
  start: (
    <TextLink href={copy.playgroundAddress} leavesApp={true}>
      {copy.playgroundLink}
    </TextLink>
  ),
  kinds: { href: { type: 'words' } },
})
