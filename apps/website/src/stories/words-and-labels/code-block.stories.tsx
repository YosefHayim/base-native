import type { Meta, StoryObj } from '@storybook/react-native'
import { StyleSheet } from 'react-native'
import { expect, spyOn } from 'storybook/test'
import {
  CodeBlock,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockHeader,
  CodeBlockLine,
} from 'touchmade/code-block'
import { design } from 'touchmade/design'

import copy from '@/copy/code-block.json'
import { CodeBlockExamples } from '@/examples/words-and-labels/code-block-examples'

interface SampleLine {
  id: string
  label: string
  variant: 'default' | 'added' | 'removed' | 'highlighted'
}

const styles = StyleSheet.create({
  block: {
    maxWidth: design.dialogMaxWidth,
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
    <CodeBlock style={styles.block}>
      <CodeBlockContent lineNumbers>
        {sampleLines.map(showSampleLine)}
      </CodeBlockContent>
    </CodeBlock>
  )
}

const indentedLine = "  to: 'noa@example.com',"

function showIndentedLine() {
  return (
    <CodeBlock style={styles.block}>
      <CodeBlockContent>
        <CodeBlockLine>{indentedLine}</CodeBlockLine>
      </CodeBlockContent>
    </CodeBlock>
  )
}

const meta = {
  title: 'CodeBlock',
  component: CodeBlockExamples,
} satisfies Meta<typeof CodeBlockExamples>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function copyTheSnippet({ canvas, userEvent }: PlayStep) {
  // The test browser refuses real clipboard writes.
  const writeText = spyOn(navigator.clipboard, 'writeText').mockResolvedValue()
  const copyButton = canvas.getByRole('button', { name: copy.copyWord })

  await userEvent.click(copyButton)

  // The button was given no text: it reads the lines of its own block.
  await expect(writeText).toHaveBeenLastCalledWith(
    `${copy.lineOne}\n${copy.lineTwo}\n${copy.lineThree}`,
  )

  const copiedButton = await canvas.findByRole('button', {
    name: copy.copiedWord,
  })

  await expect(copiedButton).toBeVisible()
}

async function keepTheIndent({ canvas }: PlayStep) {
  const line = canvas.getByText(indentedLine.trim())

  // Any other value makes the browser drop the spaces before the code.
  await expect(line).toHaveStyle({ whiteSpace: 'pre' })
}

function showButtonOutsideABlock() {
  return <CodeBlockCopyButton />
}

function LineOfAnApp() {
  return <CodeBlockLine>{copy.lineTwo}</CodeBlockLine>
}

function showLinesOfAnApp() {
  return (
    <CodeBlock style={styles.block}>
      <CodeBlockHeader>
        <CodeBlockCopyButton />
      </CodeBlockHeader>
      <CodeBlockContent>
        <CodeBlockLine>{copy.lineOne}</CodeBlockLine>
        <LineOfAnApp />
      </CodeBlockContent>
    </CodeBlock>
  )
}

function showTwoContents() {
  return (
    <CodeBlock style={styles.block}>
      <CodeBlockHeader>
        <CodeBlockCopyButton />
      </CodeBlockHeader>
      <CodeBlockContent>{copy.lineOne}</CodeBlockContent>
      <CodeBlockContent>{copy.lineTwo}</CodeBlockContent>
    </CodeBlock>
  )
}

async function saysThatNothingWasCopied({ canvas, userEvent }: PlayStep) {
  const writeText = spyOn(navigator.clipboard, 'writeText').mockResolvedValue()
  const tellDeveloper = spyOn(console, 'error').mockReturnValue()

  writeText.mockClear()
  await userEvent.click(canvas.getByRole('button', { name: copy.copyWord }))

  await expect(writeText).not.toHaveBeenCalled()
  await expect(tellDeveloper).toHaveBeenCalledWith(
    expect.objectContaining({
      message: expect.stringContaining('Pass it as value'),
    }),
  )
  await expect(canvas.queryByText(copy.copiedWord)).toBeNull()
}

async function copiesBothContents({ canvas, userEvent }: PlayStep) {
  const writeText = spyOn(navigator.clipboard, 'writeText').mockResolvedValue()

  await userEvent.click(canvas.getByRole('button', { name: copy.copyWord }))

  await expect(writeText).toHaveBeenLastCalledWith(
    `${copy.lineOne}\n${copy.lineTwo}`,
  )
}

export const CopyButtonOutsideABlock: Story = {
  render: showButtonOutsideABlock,
  play: saysThatNothingWasCopied,
}

export const CopyButtonBesideLinesOfAnApp: Story = {
  render: showLinesOfAnApp,
  play: saysThatNothingWasCopied,
}

export const CopyButtonOfTwoContents: Story = {
  render: showTwoContents,
  play: copiesBothContents,
}

export const Indented: Story = {
  render: showIndentedLine,
  play: keepTheIndent,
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
