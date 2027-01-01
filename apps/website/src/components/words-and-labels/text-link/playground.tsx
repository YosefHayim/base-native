import { Text } from 'touchmade/text'
import { TextLink } from 'touchmade/text-link'
import { createPlayground } from '@/docs/playground-section/playground'
import copy from './words.json'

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
