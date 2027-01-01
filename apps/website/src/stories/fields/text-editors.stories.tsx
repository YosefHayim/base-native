import type { Meta, StoryObj } from '@storybook/react-native'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { expect, fireEvent, waitFor } from 'storybook/test'
import {
  type EditorPicture,
  TextEditor,
  TextEditorReading,
  TextEditorSurface,
  TextEditorToolbar,
} from 'touchmade/text-editors'

import { TextEditorsShowcase } from '@/examples/fields/text-editors-showcase'

const TULIPS: EditorPicture = {
  address: 'https://example.com/tulips.jpg',
  description: 'Tulips',
}

const STRANGERS_PICTURES = [
  '![Tulips](https://example.com/tulips.jpg)',
  '![Hidden counter](https://who-reads.example/1.gif)',
  '![Inside the text](data:image/gif;base64,R0lGODlhAQABAAAAACw=)',
]

interface NoteProps {
  firstNote: string
  hasPicker?: boolean
}

function Note({ firstNote, hasPicker = true }: NoteProps) {
  const [note, setNote] = useState(firstNote)

  async function pickTulips() {
    return TULIPS
  }

  return (
    <View style={styles.note}>
      <TextEditor
        level="advanced"
        placeholder="Note"
        value={note}
        onChangeText={setNote}
        {...(hasPicker && { onPickImage: pickTulips })}
      >
        <TextEditorToolbar />
        <TextEditorSurface />
      </TextEditor>
      <Text testID="saved">{note}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  note: {
    width: 360,
    gap: 16,
  },
})

const meta = {
  title: 'Text editors',
  component: Note,
  args: {
    firstNote: 'Bring gloves please',
  },
} satisfies Meta<typeof Note>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

function findField({ canvas }: PlayStep) {
  return canvas.getByRole<HTMLTextAreaElement>('textbox', { name: 'Note' })
}

async function press({ canvas, userEvent }: PlayStep, name: string) {
  await userEvent.click(canvas.getByRole('button', { name }))
}

async function chooseWords(step: PlayStep, words: string) {
  const field = findField(step)
  const start = field.value.indexOf(words)

  await step.userEvent.click(field)
  field.setSelectionRange(start, start + words.length)

  // The field learns of chosen words when the shift key is let go.
  fireEvent.keyUp(field, { key: 'Shift' })
}

function readChosenWords(step: PlayStep) {
  const field = findField(step)

  return field.value.slice(field.selectionStart, field.selectionEnd)
}

async function expectSaved({ canvas }: PlayStep, note: string) {
  await waitFor(function isSaved() {
    expect(canvas.getByTestId('saved').textContent).toBe(note)
  })
}

async function markWordsAndUndo(step: PlayStep) {
  await chooseWords(step, 'gloves')
  await press(step, 'Bold')
  await expectSaved(step, 'Bring **gloves** please')
  await expect(readChosenWords(step)).toBe('gloves')
  await expect(findField(step)).toHaveFocus()
  await expect(
    step.canvas.getByRole('button', { name: 'Bold' }),
  ).toHaveAttribute('aria-pressed', 'true')

  await press(step, 'Italic')
  await expectSaved(step, 'Bring **_gloves_** please')

  await press(step, 'Undo')
  await press(step, 'Undo')
  await expectSaved(step, 'Bring gloves please')

  await press(step, 'Redo')
  await expectSaved(step, 'Bring **gloves** please')
}

async function writeList(step: PlayStep) {
  const field = findField(step)

  await step.userEvent.click(field)
  await press(step, 'Numbered list')
  await step.userEvent.type(field, 'gloves{Enter}soup{Enter}{Enter}See you')
  await expectSaved(step, '1. gloves\n2. soup\nSee you')

  await chooseWords(step, '1. gloves\n2. soup')
  await press(step, 'Bulleted list')
  await expectSaved(step, '- gloves\n- soup\nSee you')
}

async function linkWords(step: PlayStep) {
  const { canvas, userEvent } = step

  await chooseWords(step, 'gloves')
  await press(step, 'Link')

  const addressField = canvas.getByRole('textbox', { name: 'Web address' })

  await userEvent.type(addressField, 'nowhere{Enter}')
  await expect(
    canvas.getByText('Type a whole address, like example.com'),
  ).toBeVisible()

  await userEvent.clear(addressField)
  await userEvent.type(addressField, 'example.com/gloves{Enter}')
  await expectSaved(step, 'Bring [gloves](https://example.com/gloves) please')

  await press(step, 'Link')
  await expect(
    canvas.getByRole('textbox', { name: 'Web address' }),
  ).toHaveValue('https://example.com/gloves')
  await press(step, 'Remove link')
  await expectSaved(step, 'Bring gloves please')
}

async function pasteAddress(step: PlayStep) {
  await chooseWords(step, 'gloves')
  await step.userEvent.paste('https://example.com')
  await expectSaved(step, 'Bring [gloves](https://example.com) please')

  await press(step, 'Undo')
  await expectSaved(step, 'Bring https://example.com please')
}

async function addPictureAndRead(step: PlayStep) {
  const { canvas } = step

  await step.userEvent.click(findField(step))
  await press(step, 'Add a picture')
  await expectSaved(
    step,
    'Bring gloves please\n\n![Tulips](https://example.com/tulips.jpg)\n\n',
  )

  await press(step, 'Read it finished')
  await expect(canvas.getByLabelText('Tulips')).toBeVisible()
  await expect(canvas.queryByRole('textbox')).toBeNull()

  await press(step, 'Go on writing')
  await expect(findField(step)).toBeVisible()
}

async function lookForPictureButton({ canvas }: PlayStep) {
  await expect(canvas.getByRole('button', { name: 'Link' })).toBeVisible()
  await expect(
    canvas.queryByRole('button', { name: 'Add a picture' }),
  ).toBeNull()
}

async function readStrangersPictures({ canvas }: PlayStep) {
  await expect(canvas.getByText('Hidden counter')).toBeVisible()
  await expect(canvas.getByText('Inside the text')).toBeVisible()
  await expect(canvas.getByLabelText('Tulips')).toBeVisible()
  await expect(canvas.queryByLabelText('Hidden counter')).toBeNull()
  await expect(canvas.queryByLabelText('Inside the text')).toBeNull()
}

function isOurPicture(address: string) {
  return address.startsWith('https://example.com/')
}

async function writeListByHand(step: PlayStep) {
  const field = findField(step)

  await step.userEvent.click(field)
  await step.userEvent.type(field, '- soup{Enter}bread')
  await expect(field).toHaveValue('• soup\n• bread')
  await expectSaved(step, '- soup\n- bread')
}

async function useKeys(step: PlayStep) {
  await chooseWords(step, 'gloves')
  await step.userEvent.keyboard('{Control>}b{/Control}')
  await expectSaved(step, 'Bring **gloves** please')

  await step.userEvent.keyboard('{Control>}z{/Control}')
  await expectSaved(step, 'Bring gloves please')
}

async function postNote(step: PlayStep) {
  await press(step, 'Post note')
  await expect(
    await step.canvas.findByRole('heading', { name: 'Planting day' }),
  ).toBeVisible()

  await press(step, 'Edit note')
  await expect(await step.canvas.findByRole('textbox')).toBeVisible()
}

export const MarksChosenWords: Story = { play: markWordsAndUndo }

export const WritesAList: Story = {
  args: { firstNote: '' },
  play: writeList,
}

export const LinksWords: Story = { play: linkWords }

export const PastesAnAddressOverWords: Story = { play: pasteAddress }

export const AddsAPicture: Story = { play: addPictureAndRead }

export const HidesThePictureButtonWithoutAPicker: Story = {
  args: { hasPicker: false },
  play: lookForPictureButton,
}

export const DescribesPicturesOfStrangers: Story = {
  render: function renderStrangersNote() {
    return (
      <TextEditorReading
        canShowPicture={isOurPicture}
        text={STRANGERS_PICTURES.join('\n')}
      />
    )
  },
  play: readStrangersPictures,
}

export const ShowsBulletsAndSavesDashes: Story = {
  args: { firstNote: '' },
  play: writeListByHand,
}

export const FollowsTheKeys: Story = { play: useKeys }

export const PostsANote: Story = {
  render: function renderShowcase() {
    return <TextEditorsShowcase />
  },
  play: postNote,
}
