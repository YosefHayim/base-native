import { fireEvent, render } from '@testing-library/react-native'
import { describe, expect, test } from 'vitest'

import {
  CodeBlock,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockHeader,
  CodeBlockLine,
  CodeBlockTitle,
} from './code-block'

async function showsTheCodeAndTitle() {
  const view = await render(
    <CodeBlock>
      <CodeBlockHeader>
        <CodeBlockTitle>Example</CodeBlockTitle>
      </CodeBlockHeader>
      <CodeBlockContent>
        <CodeBlockLine>const answer = 42</CodeBlockLine>
      </CodeBlockContent>
    </CodeBlock>,
  )

  expect(view.getByText('Example')).toBeTruthy()
  expect(view.getByText('const answer = 42')).toBeTruthy()
}

async function switchesToTheCopiedLabel() {
  const view = await render(
    <CodeBlock>
      <CodeBlockCopyButton
        copiedLabel="Copied"
        label="Copy"
        value="const answer = 42"
      />
    </CodeBlock>,
  )

  expect(view.getByText('Copy')).toBeTruthy()

  await fireEvent.press(view.getByRole('button'))

  expect(view.getByText('Copied')).toBeTruthy()
}

describe('CodeBlock', function describeCodeBlock() {
  test('shows the code and title', showsTheCodeAndTitle)
  test('switches to the copied label', switchesToTheCopiedLabel)
})
