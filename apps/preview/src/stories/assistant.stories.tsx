import type { Meta, StoryObj } from '@storybook/react-native'
import { useState } from 'react'
import { Pressable, Text } from 'react-native'
import { expect } from 'storybook/test'

import { AssistantWindow } from '@/assistant/assistant-window'

const meta = {
  title: 'Assistant',
  component: AssistantBehindButton,
} satisfies Meta<typeof AssistantBehindButton>

export default meta

type Story = StoryObj<typeof meta>

function AssistantBehindButton() {
  const [isOpen, setIsOpen] = useState(false)

  function handleOpen() {
    setIsOpen(true)
  }

  function handleClose() {
    setIsOpen(false)
  }

  return (
    <>
      {isOpen == false && (
        <Pressable role="button" onPress={handleOpen}>
          <Text>Ask</Text>
        </Pressable>
      )}
      <AssistantWindow
        isOpen={isOpen}
        onClose={handleClose}
        onSearch={handleClose}
      />
    </>
  )
}

export const ClosedByThePhone: Story = {
  name: 'Can be opened again after the back button of a phone closed it',
  async play({ canvas, canvasElement, userEvent }) {
    await userEvent.click(canvas.getByRole('button', { name: 'Ask' }))

    const dialog = canvasElement.querySelector('dialog')

    await expect(dialog).toHaveAttribute('open')

    // What the browser does by itself for that button.
    dialog?.close()

    await userEvent.click(await canvas.findByRole('button', { name: 'Ask' }))
    await expect(dialog).toHaveAttribute('open')
  },
}
