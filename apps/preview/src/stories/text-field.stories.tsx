import type { Meta, StoryObj } from '@storybook/react-native'
import { type FieldKind, TextField } from 'base-native/text-field'
import { useState } from 'react'

import en from '../en.json'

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
      fieldKind={fieldKind}
      isDisabled={isDisabled}
      isInvalid={isInvalid}
      label={label}
      placeholder={placeholder}
      typedText={typedText}
      onType={handleType}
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

export const Name: Story = {}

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
