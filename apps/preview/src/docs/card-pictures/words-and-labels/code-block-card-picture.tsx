import { StyleSheet, Text } from 'react-native'
import {
  CodeBlock,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockFooter,
  CodeBlockHeader,
  CodeBlockLine,
  CodeBlockTitle,
} from 'touchmade/code-block'
import { design } from 'touchmade/design'

import copy from '@/copy/code-block.json'
import { FittedCardPicture } from '@/docs/card-pictures/card-picture-frame'
import { copyOnDevice } from '@/docs/component-page/copy-on-device'

interface CodeSampleLine {
  label: string
  lineKey: string
  variant: 'default' | 'highlighted'
}

export function CodeBlockCardPicture() {
  return (
    <FittedCardPicture
      cardPictureHeight={codeBlockCardPictureHeight}
      cardPictureWidth={codeBlockCardPictureWidth}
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
          <Text style={styles.footer}>{copy.footer}</Text>
        </CodeBlockFooter>
      </CodeBlock>
    </FittedCardPicture>
  )
}

const styles = StyleSheet.create({
  footer: {
    color: design.mutedForeground,
    fontSize: design.labelSize,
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

const codeGlyphWidth = design.bodySize * monoAdvanceRatio
const codeTextWidth = copy.lineOne.length * codeGlyphWidth
const codeWidthSlack = codeGlyphWidth
const codeBlockCardPictureWidth =
  codeBorderWidth * 2 +
  design.fieldPaddingHorizontal * 2 +
  design.controlHeightSmall +
  design.actionGap * 3 +
  codeTextWidth +
  codeWidthSlack

const codeBandHeight = design.captionGap * 2 + design.labelSize
const codeHeaderHeight = codeBandHeight + codeBorderWidth
const codeFooterHeight = codeBandHeight + codeBorderWidth
const codeLineHeight = design.switchInset * 2 + design.bodySize
const codeColumnHeight =
  design.captionGap * 2 + codeLineHeight * codeLines.length
const codeBlockCardPictureHeight =
  codeBorderWidth * 2 + codeHeaderHeight + codeColumnHeight + codeFooterHeight
