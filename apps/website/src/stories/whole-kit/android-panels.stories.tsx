import type { Meta, StoryObj } from '@storybook/react-native'
import { BackHandler, Platform, StyleSheet, Text, View } from 'react-native'
import { expect, fireEvent, fn, spyOn, waitFor } from 'storybook/test'
import {
  Combobox,
  ComboboxContent,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from 'touchmade/combobox'
import { ScreenTextArea } from 'touchmade/parts/screen-text-area'

const CITIES = ['Haifa', 'Jaffa', 'Eilat']

// The card cuts what runs over its edge, as many cards do.
function CityInCard() {
  return (
    <View style={styles.page}>
      <Text>Where do you live?</Text>
      <View style={styles.card}>
        <Combobox entrance="none">
          <ComboboxInput label="City" placeholder="Search a city" />
          <ComboboxContent>
            <ComboboxList>
              {CITIES.map(function showCity(city) {
                return (
                  <ComboboxItem key={city} value={city}>
                    {city}
                  </ComboboxItem>
                )
              })}
            </ComboboxList>
          </ComboboxContent>
        </Combobox>
        <Text>We only use it for the delivery</Text>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  page: {
    gap: 16,
    padding: 24,
  },
  card: {
    gap: 16,
    overflow: 'hidden',
    padding: 16,
  },
})

type AnswerBack = Parameters<typeof BackHandler.addEventListener>[1]

const backPresses = new Set<AnswerBack>()

function pressBack() {
  const lastOpened = [...backPresses].at(-1)

  return lastOpened?.({ type: 'hardwareBackPress', timeStamp: 0 })
}

const meta = {
  title: 'Panels on Android',
  component: CityInCard,
  beforeEach: function pretendAndroid() {
    const system = Platform.OS

    Object.assign(Platform, { OS: 'android' })
    spyOn(BackHandler, 'addEventListener').mockImplementation(
      function listen(_eventName, answerBack) {
        backPresses.add(answerBack)

        return {
          remove() {
            backPresses.delete(answerBack)
          },
        }
      },
    )

    return function stopPretending() {
      Object.assign(Platform, { OS: system })
      backPresses.clear()
    }
  },
} satisfies Meta<typeof CityInCard>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function closeByPressBeside({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: 'Show choices' }))
  await expect(canvas.getByText('Jaffa')).toBeVisible()

  const note = canvas.getByText('We only use it for the delivery')
  const { left, top } = note.getBoundingClientRect()
  const pressed = document.elementFromPoint(left + 4, top + 4)

  // The press lands beside the list, not on what stands under it.
  await expect(pressed).not.toBe(note)

  if (pressed != null) {
    await userEvent.click(pressed)
  }

  await expect(canvas.queryByText('Jaffa')).toBeNull()
}

// Every city has an "a", so the whole list stays.
async function openByTyping({ canvas, userEvent }: PlayStep) {
  const field = canvas.getByLabelText('City')

  await userEvent.type(field, 'a')
  await expect(canvas.getByText('Jaffa')).toBeVisible()

  return field
}

async function stayClosedOnFocus({ canvas }: PlayStep) {
  canvas.getByLabelText('City').focus()

  await expect(canvas.getByLabelText('City')).toHaveFocus()
  await expect(canvas.queryByText('Jaffa')).toBeNull()
}

async function closeWithTheField(step: PlayStep) {
  const field = await openByTyping(step)

  field.blur()

  await waitFor(async function listIsClosed() {
    await expect(step.canvas.queryByText('Jaffa')).toBeNull()
  })
}

async function keepListForTheNextPress(step: PlayStep) {
  const { canvas, userEvent } = step
  const field = await openByTyping(step)

  await fireEvent.touchEnd(canvas.getByText('Jaffa'))
  field.blur()

  await expect(canvas.getByText('Jaffa')).toBeVisible()

  await userEvent.click(canvas.getByText('Jaffa'))
  await expect(field).toHaveValue('Jaffa')
}

async function closeWithBack(step: PlayStep) {
  const { canvas } = step

  await openByTyping(step)
  await expect(pressBack()).toBe(true)

  // Closed, it leaves the button to the page again.
  await waitFor(async function leavesTheButton() {
    await expect(canvas.queryByText('Jaffa')).toBeNull()
    await expect(backPresses.size).toBe(0)
  })
}

async function showTheWholeList(step: PlayStep) {
  const { canvas } = step

  await openByTyping(step)

  const last = canvas.getByText('Eilat').getBoundingClientRect()
  const note = canvas.getByText('We only use it for the delivery')

  await expect(note.getBoundingClientRect().top).toBeGreaterThan(last.bottom)
}

export const PressBesideClosesTheList: Story = {
  play: closeByPressBeside,
}

export const FocusAloneOpensNothing: Story = {
  play: stayClosedOnFocus,
}

export const LeavingTheFieldClosesTheList: Story = {
  play: closeWithTheField,
}

export const PressInTheListKeepsItOpen: Story = {
  play: keepListForTheNextPress,
}

export const BackClosesTheList: Story = {
  play: closeWithBack,
}

export const ListIsNotCutByItsCard: Story = {
  play: showTheWholeList,
}

function showNoteField() {
  return (
    <ScreenTextArea
      label="Note"
      maxLength={100}
      placeholder="Anything we should know?"
      text=""
      writeCount={String}
      onChangeText={fn()}
    />
  )
}

// Android drops the padding of a field that gets a shadow.
async function marksTheNoteByItsLine({ canvas, userEvent }: PlayStep) {
  const note = canvas.getByRole('textbox', { name: 'Note' })
  const lineBefore = getComputedStyle(note).borderColor

  await userEvent.click(note)
  await expect(getComputedStyle(note).borderColor).not.toBe(lineBefore)
  await expect(getComputedStyle(note).boxShadow).toBe('none')
}

export const FocusedNoteKeepsItsPadding: Story = {
  render: showNoteField,
  play: marksTheNoteByItsLine,
}
