import type { Meta, StoryObj } from '@storybook/react-native'
import {
  CodeBlock,
  CodeBlockContent,
  CodeBlockLine,
} from 'base-native/code-block'
import { theme } from 'base-native/theme'
import { StyleSheet } from 'react-native'
import { expect } from 'storybook/test'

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

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function copyTheSnippet({ canvas, userEvent }: PlayStep) {
  const copyButton = canvas.getByRole('button', { name: copy.copyWord })

  await userEvent.click(copyButton)

  const copiedButton = canvas.getByRole('button', { name: copy.copiedWord })

  await expect(copiedButton).toBeVisible()
}

export const Composed: Story = {
  play: copyTheSnippet,
}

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
