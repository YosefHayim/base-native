import type { Meta, StoryObj } from '@storybook/react-native'
import { StyleSheet, Text, View } from 'react-native'
import { expect, fn, screen, waitFor } from 'storybook/test'
import { design } from 'touchmade/design'
import { DirectionProvider } from 'touchmade/direction'
import { JumpSeparator, Separator } from 'touchmade/separator'

import copy from '@/copy/separator.json'
import { SeparatorShowcase } from '@/examples/layout/separator-showcase'

function Bill() {
  return (
    <View style={styles.bill}>
      <Text style={styles.words}>{copy.aboveLine}</Text>
      <Separator entrance="none" />
      <View style={styles.beside}>
        <Text style={styles.words}>{copy.leftWords}</Text>
        <Separator entrance="none" orientation="vertical" />
        <Text style={styles.words}>{copy.rightWords}</Text>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  bill: {
    width: 240,
    gap: 14,
  },
  beside: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  words: {
    color: design.foreground,
    fontSize: design.labelSize,
  },
  arabicLine: {
    width: 280,
  },
})

const meta = {
  title: 'Separator',
  component: Bill,
} satisfies Meta<typeof Bill>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

function isJune(name: string) {
  return name.startsWith('June')
}

function isMarch(name: string) {
  return name.startsWith('March')
}

function isMay(name: string) {
  return name.startsWith('مايو')
}

async function jumpToMarch({ canvas, userEvent }: PlayStep) {
  const juneLine = await canvas.findByRole('button', { name: isJune })
  const listTop = juneLine.getBoundingClientRect().top

  await userEvent.click(juneLine)

  const june = await screen.findByRole('option', { name: isJune })

  await expect(june).toHaveAttribute('aria-selected', 'true')

  await userEvent.click(screen.getByRole('option', { name: isMarch }))

  const marchLine = canvas.getByRole('button', { name: isMarch })

  await waitFor(function marchIsAtTheTop() {
    const { top } = marchLine.getBoundingClientRect()

    expect(Math.abs(top - listTop)).toBeLessThan(2)
  })
}

const jump = fn()

function ArabicLine() {
  return (
    <DirectionProvider direction="rtl">
      <JumpSeparator
        onValueChange={jump}
        places={[
          { id: 'june', label: 'يونيو', detail: '312' },
          { id: 'may', label: 'مايو', detail: '538' },
        ]}
        style={styles.arabicLine}
        value="june"
      />
    </DirectionProvider>
  )
}

async function readsFromTheRight({ canvas, userEvent }: PlayStep) {
  const name = canvas.getByRole('button')
  const detail = canvas.getByText('312')

  await expect(name.getBoundingClientRect().left).toBeGreaterThan(
    detail.getBoundingClientRect().right,
  )

  await userEvent.click(name)

  await userEvent.click(await screen.findByRole('option', { name: isMay }))

  await waitFor(function toldTheApp() {
    expect(jump).toHaveBeenCalledWith('may')
  })
}

export const PlainLines: Story = {}

export const JumpToAnotherMonth: Story = {
  render: SeparatorShowcase,
  play: jumpToMarch,
}

export const FromRightToLeft: Story = {
  render: ArabicLine,
  play: readsFromTheRight,
}
