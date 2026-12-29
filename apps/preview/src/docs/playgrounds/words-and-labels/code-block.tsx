import {
  CodeBlock,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockHeader,
  CodeBlockLine,
  CodeBlockTitle,
} from 'touchmade/code-block'

import copy from '@/copy/code-block.json'

import { createPlayground } from '@/docs/playground-section/playground'

const blockWidth = { maxWidth: 420 }

export const codeBlockPlayground = createPlayground({
  control: CodeBlock,
  apiRows: copy.api,
  importsByPath: {
    'touchmade/code-block': {
      CodeBlock,
      CodeBlockActions,
      CodeBlockContent,
      CodeBlockCopyButton,
      CodeBlockHeader,
      CodeBlockLine,
      CodeBlockTitle,
    },
  },
  start: (
    <CodeBlock style={blockWidth}>
      <CodeBlockHeader>
        <CodeBlockTitle>{copy.blockTitle}</CodeBlockTitle>
        <CodeBlockActions>
          <CodeBlockCopyButton
            copiedLabel={copy.copiedWord}
            label={copy.copyWord}
            value={copy.sampleCode}
          />
        </CodeBlockActions>
      </CodeBlockHeader>
      <CodeBlockContent lineNumbers={true}>
        <CodeBlockLine>{copy.lineOne}</CodeBlockLine>
        <CodeBlockLine variant="highlighted">{copy.lineTwo}</CodeBlockLine>
        <CodeBlockLine>{copy.lineThree}</CodeBlockLine>
      </CodeBlockContent>
    </CodeBlock>
  ),
  alsoTries: ['CodeBlockContent lineNumbers', 'CodeBlockContent wrap'],
})
