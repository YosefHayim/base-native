import { Markdown } from 'base-native/markdown'

import copy from '@/copy/markdown.json'

import {
  changesSetting,
  createPlayground,
} from '../playground-section/playground'

const answerWidth = { width: 300, maxWidth: '100%' } as const

export const markdownPlayground = createPlayground({
  control: Markdown,
  apiRows: copy.api,
  importsByPath: { 'base-native/markdown': { Markdown } },
  start: (
    <Markdown
      streaming={false}
      style={answerWidth}
      text={copy.playgroundText}
      onTextChange={changesSetting('text')}
    />
  ),
})
