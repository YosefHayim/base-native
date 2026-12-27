import { Markdown } from 'base-native/markdown'

import copy from '@/copy/markdown.json'

const sampleWidth = { width: 196, alignSelf: 'center' } as const

export function MarkdownSample() {
  return <Markdown size="sm" style={sampleWidth} text={copy.sampleText} />
}
