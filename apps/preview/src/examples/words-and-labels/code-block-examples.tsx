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
import { copyOnDevice } from '@/docs/component-page/copy-on-device'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

interface ExampleLine {
  id: string
  label: string
  variant: 'default' | 'added' | 'removed' | 'highlighted'
}

const EXAMPLE_LINES: readonly ExampleLine[] = [
  { id: 'install', label: copy.lineOne, variant: 'default' },
  { id: 'dev', label: copy.lineTwo, variant: 'highlighted' },
  { id: 'gallery', label: copy.lineThree, variant: 'default' },
]

function showExampleLine(line: ExampleLine) {
  return (
    <CodeBlockLine key={line.id} variant={line.variant}>
      {line.label}
    </CodeBlockLine>
  )
}

interface CodeBlockExampleProps {
  size: 'md' | 'sm'
  variant: 'default' | 'destructive'
}

function CodeBlockExample({ size, variant }: CodeBlockExampleProps) {
  return (
    <CodeBlock
      entrance="none"
      size={size}
      style={styles.block}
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
        {EXAMPLE_LINES.map(showExampleLine)}
      </CodeBlockContent>

      <CodeBlockFooter>
        <Text style={styles.footer}>{copy.footer}</Text>
      </CodeBlockFooter>
    </CodeBlock>
  )
}

interface CodeBlockExamplesProps {
  variant?: 'default' | 'destructive'
  size?: 'md' | 'sm'
}

export function CodeBlockExamples({
  variant = 'default',
  size = 'md',
}: CodeBlockExamplesProps) {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.partsNote} title={copy.partsTitle}>
        <ExampleCase
          api={copy.composedApi}
          name={copy.composedName}
          span="half"
        >
          <CodeBlockExample size={size} variant={variant} />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

const styles = StyleSheet.create({
  block: {
    width: '100%',
    maxWidth: design.dialogMaxWidth,
  },
  footer: {
    color: design.mutedForeground,
    fontSize: design.labelSize,
  },
})
