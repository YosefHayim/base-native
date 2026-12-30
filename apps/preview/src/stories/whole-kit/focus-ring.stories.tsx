import type { Meta, StoryObj } from '@storybook/react-native'
import { useState } from 'react'
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native'
import { expect, waitFor } from 'storybook/test'
import { PasswordField } from 'touchmade/password-field'
import { SearchBar } from 'touchmade/search-bar'
import { TextField } from 'touchmade/text-field'
import { Textarea } from 'touchmade/textarea'

const OWN_BORDER = 'teal'
const SEE_THROUGH = 'transparent'

const styles = StyleSheet.create({
  page: {
    height: 700,
    width: 360,
  },
  margins: {
    marginTop: 10,
    marginBottom: 14,
    marginHorizontal: 30,
  },
  atTheEnd: {
    alignSelf: 'flex-end',
    width: 180,
  },
  ownBorder: {
    borderColor: OWN_BORDER,
    borderRadius: 28,
    borderWidth: 3,
  },
  seeThrough: {
    backgroundColor: SEE_THROUGH,
  },
  highWords: {
    fontSize: 22,
    padding: 24,
  },
  growing: {
    flex: 1,
    minHeight: 120,
  },
  fixedHeight: {
    height: 90,
    opacity: 0.6,
  },
})

const APP_STYLES = [
  { name: 'margins', appStyle: styles.margins },
  { name: 'at the end', appStyle: styles.atTheEnd },
  { name: 'own border', appStyle: styles.ownBorder },
  { name: 'see-through', appStyle: styles.seeThrough },
  { name: 'high words', appStyle: styles.highWords },
  { name: 'growing', appStyle: styles.growing },
  { name: 'fixed height', appStyle: styles.fixedHeight },
]

const meta = {
  title: 'Focus ring of a field',
  component: Fields,
  beforeEach() {
    const browser = Platform.OS

    return function putBrowserBack() {
      Platform.OS = browser
    }
  },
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
      <SearchBar label="Search" value={words} onChangeText={setWords} />
      <PasswordField label="Password" />
    </View>
  )
}

function hasRing(element: Element | null | undefined) {
  return element != null && getComputedStyle(element).boxShadow != 'none'
}

// On Android a field with a shadow of its own loses its padding, so the ring
// belongs to a frame around the field.
async function keepRingOffTheField({ canvas, userEvent }: PlayStep) {
  const fields = [
    canvas.getByLabelText('Name'),
    canvas.getByPlaceholderText('Notes'),
    canvas.getByLabelText('Search'),
    canvas.getByLabelText('Password'),
  ]

  for (const field of fields) {
    await userEvent.click(field)

    const frame = field.parentElement

    expect(document.activeElement).toBe(field)
    expect(hasRing(field)).toBe(false)
    expect(hasRing(frame) || hasRing(frame?.parentElement)).toBe(true)
  }
}

export const StandsAroundTheFieldOnAndroid: Story = {
  play: keepRingOffTheField,
  beforeEach() {
    Platform.OS = 'android'
  },
}

function StyledByTheApp() {
  const [drawing, setDrawing] = useState(1)

  function drawAgain() {
    setDrawing(drawing + 1)
  }

  return (
    <View style={styles.page}>
      <Pressable accessibilityRole="button" onPress={drawAgain}>
        <Text>Draw again</Text>
      </Pressable>

      {APP_STYLES.map(function showArea({ name, appStyle }) {
        return (
          <Textarea
            entrance="none"
            key={`${name}, drawing ${drawing}`}
            style={appStyle}
          />
        )
      })}
    </View>
  )
}

function readBox(element: Element | null) {
  if (element == null) {
    throw new Error('The field has no frame')
  }

  const { left, top, width, height } = element.getBoundingClientRect()
  const { backgroundColor, borderColor, borderRadius, borderWidth, opacity } =
    getComputedStyle(element)

  return {
    place: { left, top, width, height },
    backgroundColor,
    borderColor,
    borderRadius,
    borderWidth,
    opacity,
  }
}

function readWords(element: Element) {
  const { left, top, bottom } = element.getBoundingClientRect()
  const { borderTopWidth, fontSize, paddingLeft, paddingTop } =
    getComputedStyle(element)
  const edge = Number.parseFloat(borderTopWidth)

  return {
    left: left + edge + Number.parseFloat(paddingLeft),
    top: top + edge + Number.parseFloat(paddingTop),
    // Down to here a press reaches the words.
    pressableTo: bottom - edge,
    fontSize,
  }
}

async function looksTheSameWithAFrame({ canvas, userEvent }: PlayStep) {
  const fields = canvas.getAllByRole('textbox')
  const boxes = fields.map(readBox)
  const words = fields.map(readWords)

  expect(fields).toHaveLength(APP_STYLES.length)

  Platform.OS = 'android'
  await userEvent.click(canvas.getByRole('button', { name: 'Draw again' }))

  await waitFor(function isDrawnAgain() {
    expect(fields[0]).not.toBeInTheDocument()
  })

  const framedFields = canvas.getAllByRole('textbox')
  const frames = framedFields.map(function readFrame(field) {
    return readBox(field.parentElement)
  })

  expect(frames).toEqual(boxes)
  expect(framedFields.map(readWords)).toEqual(words)
}

export const KeepsTheStylesOfTheApp: Story = {
  render: StyledByTheApp,
  play: looksTheSameWithAFrame,
}
