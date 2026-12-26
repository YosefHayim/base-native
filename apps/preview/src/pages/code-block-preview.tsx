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
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

interface PreviewLine {
  id: string
  label: string
  variant: 'default' | 'added' | 'removed' | 'highlighted'
}

const PREVIEW_LINES: readonly PreviewLine[] = [
  { id: 'install', label: copy.lineOne, variant: 'default' },
  { id: 'dev', label: copy.lineTwo, variant: 'highlighted' },
  { id: 'gallery', label: copy.lineThree, variant: 'default' },
]

function showPreviewLine(line: PreviewLine) {
  return (
    <CodeBlockLine key={line.id} variant={line.variant}>
      {line.label}
    </CodeBlockLine>
  )
}

interface CodeBlockSampleProps {
  size: 'default' | 'sm'
  variant: 'default' | 'destructive'
}

function CodeBlockSample({ size, variant }: CodeBlockSampleProps) {
  return (
    <CodeBlock
      entrance="none"
      size={size}
      style={looks.block}
      variant={variant}
    >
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
        {PREVIEW_LINES.map(showPreviewLine)}
      </CodeBlockContent>

      <CodeBlockFooter>
        <Text style={looks.footer}>{copy.footer}</Text>
      </CodeBlockFooter>
    </CodeBlock>
  )
}

interface CodeBlockPreviewProps {
  variant?: 'default' | 'destructive'
  size?: 'default' | 'sm'
}

export function CodeBlockPreview({
  variant = 'default',
  size = 'default',
}: CodeBlockPreviewProps) {
  return (
    <SampleBoard>
      <SampleGroup note={copy.partsNote} title={copy.partsTitle}>
        <SampleCase api={copy.composedApi} name={copy.composedName} span="half">
          <CodeBlockSample size={size} variant={variant} />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}

const looks = StyleSheet.create({
  block: {
    width: '100%',
    maxWidth: theme.dialogMaxWidth,
  },
  footer: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
})
