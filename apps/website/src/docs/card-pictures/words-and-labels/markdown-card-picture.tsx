import { Markdown } from 'touchmade/markdown'

import copy from '@/copy/markdown.json'

const cardPictureWidth = { width: 196, alignSelf: 'center' } as const

export function MarkdownCardPicture() {
  return <Markdown size="sm" style={cardPictureWidth} text={copy.sampleText} />
}
