import type { Meta, StoryObj } from '@storybook/react-native'
import { useState } from 'react'
import { Text, View } from 'react-native'
import { expect } from 'storybook/test'
import { type FieldKind, TextField } from 'touchmade/text-field'

import en from '@/en.json'

interface TextFieldStoryProps {
  label: string
  placeholder: string
  fieldKind: FieldKind
  isDisabled: boolean
  isInvalid: boolean
}

function TextFieldStory({
  label,
  placeholder,
  fieldKind,
  isDisabled,
  isInvalid,
}: TextFieldStoryProps) {
  const [typedText, setTypedText] = useState('')

  function handleType(nextTypedText: string) {
    setTypedText(nextTypedText)
  }

  return (
    <TextField
      kind={fieldKind}
      disabled={isDisabled}
      invalid={isInvalid}
      label={label}
      placeholder={placeholder}
      value={typedText}
      onChangeText={handleType}
    />
  )
}

const meta = {
  title: 'Text field',
  component: TextFieldStory,
  args: {
    label: en.textFieldLabel,
    placeholder: en.textFieldPlaceholder,
    fieldKind: 'text',
    isDisabled: false,
    isInvalid: false,
  },
} satisfies Meta<typeof TextFieldStory>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function typeAName({ canvas, userEvent }: PlayStep) {
  const field = canvas.getByRole('textbox', { name: en.textFieldLabel })

  await userEvent.type(field, 'Ada')

  await expect(field).toHaveValue('Ada')
}

export const Name: Story = {
  play: typeAName,
}

export const Email: Story = {
  args: {
    label: en.textFieldEmailLabel,
    placeholder: en.textFieldEmailPlaceholder,
    fieldKind: 'email',
  },
}

export const Password: Story = {
  args: {
    label: en.textFieldPasswordLabel,
    placeholder: en.textFieldPasswordPlaceholder,
    fieldKind: 'password',
  },
}

export const Invalid: Story = {
  args: {
    label: en.textFieldEmailLabel,
    placeholder: en.textFieldEmailPlaceholder,
    fieldKind: 'email',
    isInvalid: true,
  },
}

export const Disabled: Story = {
  args: {
    isDisabled: true,
  },
}

function SendingStory({ label, placeholder }: TextFieldStoryProps) {
  const [typedText, setTypedText] = useState('')
  const [sentText, setSentText] = useState('')

  function send() {
    setSentText(typedText)
  }

  return (
    <View>
      <TextField
        autoFocus
        label={label}
        placeholder={placeholder}
        value={typedText}
        onChangeText={setTypedText}
        onSubmitEditing={send}
      />

      <Text>{sentText}</Text>
    </View>
  )
}

async function typeAndSend({ canvas, userEvent }: PlayStep) {
  const field = canvas.getByRole('textbox', { name: en.textFieldLabel })

  // The field has the cursor without a press.
  await expect(field).toHaveFocus()

  await userEvent.keyboard('Ada{Enter}')

  await expect(canvas.getByText('Ada')).toBeVisible()
}

export const Sends: Story = {
  render: function renderSendingStory(args) {
    return <SendingStory {...args} />
  },
  play: typeAndSend,
}
