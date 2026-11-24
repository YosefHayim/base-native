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

interface CodeBlockPreviewProps {
  variant?: 'default' | 'destructive'
  size?: 'default' | 'sm'
}

interface PreviewLine {
  id: string
  label: string
  variant: 'default' | 'added' | 'removed' | 'highlighted'
}

function showPreviewLine(line: PreviewLine) {
  return (
    <CodeBlockLine key={line.id} variant={line.variant}>
      {line.label}
    </CodeBlockLine>
  )
}

export function CodeBlockPreview({
  variant = 'default',
  size = 'default',
}: CodeBlockPreviewProps) {
  const previewLines: readonly PreviewLine[] = [
    { id: 'install', label: copy.lineOne, variant: 'default' },
    { id: 'dev', label: copy.lineTwo, variant: 'highlighted' },
    { id: 'gallery', label: copy.lineThree, variant: 'default' },
  ]

  return (
    <CodeBlock size={size} style={looks.block} variant={variant}>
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

      <CodeBlockContent lineNumbers>
        {previewLines.map(showPreviewLine)}
      </CodeBlockContent>

      <CodeBlockFooter>
        <Text style={looks.footer}>{copy.footer}</Text>
      </CodeBlockFooter>
    </CodeBlock>
  )
}

const looks = StyleSheet.create({
  block: {
    maxWidth: theme.dialogMaxWidth,
  },
  footer: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
})
