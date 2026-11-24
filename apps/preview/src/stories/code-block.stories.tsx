import type { Meta, StoryObj } from '@storybook/react-native'
import {
  CodeBlock,
  CodeBlockContent,
  CodeBlockLine,
} from 'base-native/code-block'
import { theme } from 'base-native/theme'
import { StyleSheet } from 'react-native'

import copy from '@/copy/code-block.json'
import { CodeBlockPreview } from '@/pages/code-block-preview'

interface SampleLine {
  id: string
  label: string
  variant: 'default' | 'added' | 'removed' | 'highlighted'
}

const looks = StyleSheet.create({
  block: {
    maxWidth: theme.dialogMaxWidth,
  },
})

function showSampleLine(line: SampleLine) {
  return (
    <CodeBlockLine key={line.id} variant={line.variant}>
      {line.label}
    </CodeBlockLine>
  )
}

function showLineLooks() {
  const sampleLines: readonly SampleLine[] = [
    { id: 'install', label: copy.lineOne, variant: 'default' },
    { id: 'added', label: copy.lineAdded, variant: 'added' },
    { id: 'removed', label: copy.lineRemoved, variant: 'removed' },
    { id: 'highlighted', label: copy.lineTwo, variant: 'highlighted' },
  ]

  return (
    <CodeBlock style={looks.block}>
      <CodeBlockContent lineNumbers>
        {sampleLines.map(showSampleLine)}
      </CodeBlockContent>
    </CodeBlock>
  )
}

const meta = {
  title: 'CodeBlock',
  component: CodeBlockPreview,
} satisfies Meta<typeof CodeBlockPreview>

export default meta

type Story = StoryObj<typeof meta>

export const Composed: Story = {}

export const Destructive: Story = {
  args: {
    variant: 'destructive',
  },
}

export const Small: Story = {
  args: {
    size: 'sm',
  },
}

export const LineLooks: Story = {
  render: showLineLooks,
}
