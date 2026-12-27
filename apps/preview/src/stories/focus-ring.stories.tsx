import type { Meta, StoryObj } from '@storybook/react-native'
import { PasswordField } from 'base-native/password-field'
import { SearchBar } from 'base-native/search-bar'
import { TextField } from 'base-native/text-field'
import { Textarea } from 'base-native/textarea'
import { useState } from 'react'
import { View } from 'react-native'
import { expect } from 'storybook/test'

const meta = {
  title: 'Focus ring of a field',
  component: Fields,
} satisfies Meta<typeof Fields>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

function Fields() {
  const [words, setWords] = useState('')

  return (
    <View>
      <TextField
        label="Name"
        placeholder="Your name"
        value={words}
        onChangeText={setWords}
      />
      <Textarea placeholder="Notes" />
      <PasswordField label="Password" />
      <SearchBar label="Search" value={words} onChangeText={setWords} />
    </View>
  )
}

function hasRing(element: Element) {
  return getComputedStyle(element).boxShadow != 'none'
}

// On Android a field with a shadow of its own loses its padding, so the ring
// belongs to a frame around the field.
async function keepRingOffTheField({ canvas, userEvent }: PlayStep) {
  const fields = [
    ...canvas.getAllByRole('textbox'),
    ...canvas.getAllByRole('searchbox'),
    canvas.getByLabelText('Password'),
  ]

  expect(fields).toHaveLength(4)

  for (const field of fields) {
    await userEvent.click(field)

    const frame = field.parentElement
    const shell = frame?.parentElement
    const isRingAround = [frame, shell].some(function carriesRing(around) {
      return around != null && hasRing(around)
    })

    expect(document.activeElement).toBe(field)
    expect(hasRing(field)).toBe(false)
    expect(isRingAround).toBe(true)
  }
}

export const StandsAroundTheField: Story = { play: keepRingOffTheField }
