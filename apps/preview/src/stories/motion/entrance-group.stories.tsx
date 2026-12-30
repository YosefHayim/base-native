import type { Meta, StoryObj } from '@storybook/react-native'
import { ScrollView, StyleSheet, View } from 'react-native'
import { expect, waitFor } from 'storybook/test'
import { DesignProvider, useDesign } from 'touchmade/design-provider'
import { DirectionProvider } from 'touchmade/direction'
import { EntranceGroup } from 'touchmade/entrance-group'
import { EntranceWords } from 'touchmade/entrance-words'
import { Text } from 'touchmade/text'

const FIRST_LINES = ['Sunrise yoga', 'Wheel throwing', 'Sourdough basics']
const LAST_LINE = 'Evening sketching'
const HEADING = 'Classes you can join this week'
const LONG_WAIT = { timeout: 4000 }

function ClassLine({ name }: { name: string }) {
  const design = useDesign()
  const card = {
    backgroundColor: design.card,
    borderColor: design.border,
    borderRadius: design.radiusMedium,
  }

  return (
    <View style={[styles.line, card]}>
      <Text style={{ color: design.foreground }}>{name}</Text>
    </View>
  )
}

function ClassPage() {
  const design = useDesign()

  return (
    <ScrollView
      style={[styles.screen, { backgroundColor: design.background }]}
      contentContainerStyle={styles.page}
    >
      <EntranceWords style={styles.heading}>{HEADING}</EntranceWords>
      <EntranceGroup style={styles.list}>
        {FIRST_LINES.map(function showLine(name) {
          return <ClassLine key={name} name={name} />
        })}
      </EntranceGroup>
      <View style={styles.farBelow} />
      <EntranceGroup>
        <ClassLine name={LAST_LINE} />
      </EntranceGroup>
    </ScrollView>
  )
}

const meta = {
  title: 'Entrance group',
  component: ClassPage,
} satisfies Meta<typeof ClassPage>

export default meta

type Story = StoryObj<typeof meta>
type PlayStep = Parameters<NonNullable<Story['play']>>[0]

// How see-through the line is, with everything around it.
function readOpacity(element: HTMLElement) {
  let opacity = 1
  let part: HTMLElement | null = element

  while (part != null) {
    opacity *= Number(getComputedStyle(part).opacity)
    part = part.parentElement
  }

  return opacity
}

async function waitUntilSolid(element: HTMLElement) {
  await waitFor(async function land() {
    await expect(readOpacity(element)).toBe(1)
  }, LONG_WAIT)
}

async function playWhatComesIntoView({ canvas }: PlayStep) {
  const lastLine = canvas.getByText(LAST_LINE)

  await waitUntilSolid(canvas.getByText('Sourdough basics'))
  await expect(readOpacity(lastLine)).toBe(0)

  lastLine.scrollIntoView()

  await waitUntilSolid(lastLine)
}

export const PlaysWhenItComesIntoView: Story = {
  play: playWhatComesIntoView,
}

function showRightToLeft() {
  return (
    <DirectionProvider direction="rtl">
      <ClassPage />
    </DirectionProvider>
  )
}

export const RightToLeft: Story = {
  render: showRightToLeft,
}

function showInTheDark() {
  return (
    <DesignProvider colorMode="dark">
      <ClassPage />
    </DesignProvider>
  )
}

export const Dark: Story = {
  render: showInTheDark,
}

const styles = StyleSheet.create({
  screen: { height: 420 },
  farBelow: { height: 1200 },
  page: { padding: 16, gap: 16 },
  heading: { fontSize: 22, fontWeight: '600' },
  list: { gap: 8 },
  line: { padding: 16, borderWidth: 1 },
})
