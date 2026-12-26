import {
  CodeBlock,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockFooter,
  CodeBlockHeader,
  CodeBlockLine,
  CodeBlockTitle,
} from 'base-native/code-block'
import { theme } from 'base-native/theme'
import { StyleSheet, Text } from 'react-native'

import copy from '@/copy/code-block.json'
import { copyOnDevice } from '@/docs/copy-on-device'

import { FittedSample } from './sample-frame'

interface CodeSampleLine {
  label: string
  lineKey: string
  variant: 'default' | 'highlighted'
}

export function CodeBlockSample() {
  return (
    <FittedSample
      sampleHeight={codeBlockSampleHeight}
      sampleWidth={codeBlockSampleWidth}
    >
      <CodeBlock entrance="none">
        <CodeBlockHeader>
          <CodeBlockTitle>{copy.blockTitle}</CodeBlockTitle>
          <CodeBlockActions>
            <CodeBlockCopyButton
              copiedLabel={copy.copiedWord}
              label={copy.copyWord}
              onCopy={copyOnDevice}
              value={copy.sampleCode}
            />
          </CodeBlockActions>
        </CodeBlockHeader>

        <CodeBlockContent lineNumbers>
          {codeLines.map(showCodeLine)}
        </CodeBlockContent>

        <CodeBlockFooter>
          <Text style={looks.footer}>{copy.footer}</Text>
        </CodeBlockFooter>
      </CodeBlock>
    </FittedSample>
  )
}

const looks = StyleSheet.create({
  footer: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
})

function showCodeLine(line: CodeSampleLine) {
  return (
    <CodeBlockLine key={line.lineKey} variant={line.variant}>
      {line.label}
    </CodeBlockLine>
  )
}

const codeLines: readonly CodeSampleLine[] = [
  { label: copy.lineOne, lineKey: 'install', variant: 'default' },
  { label: copy.lineTwo, lineKey: 'dev', variant: 'highlighted' },
  { label: copy.lineThree, lineKey: 'gallery', variant: 'default' },
]

const codeBorderWidth = 1

// A monospace glyph is about 0.6 of the font size.
const monoAdvanceRatio = 0.6

const codeGlyphWidth = theme.bodySize * monoAdvanceRatio
const codeTextWidth = copy.lineOne.length * codeGlyphWidth
const codeWidthSlack = codeGlyphWidth
const codeBlockSampleWidth =
  codeBorderWidth * 2 +
  theme.fieldPaddingHorizontal * 2 +
  theme.controlHeightSmall +
  theme.actionGap * 3 +
  codeTextWidth +
  codeWidthSlack

const codeBandHeight = theme.captionGap * 2 + theme.labelSize
const codeHeaderHeight = codeBandHeight + codeBorderWidth
const codeFooterHeight = codeBandHeight + codeBorderWidth
const codeLineHeight = theme.switchInset * 2 + theme.bodySize
const codeColumnHeight =
  theme.captionGap * 2 + codeLineHeight * codeLines.length
const codeBlockSampleHeight =
  codeBorderWidth * 2 + codeHeaderHeight + codeColumnHeight + codeFooterHeight
