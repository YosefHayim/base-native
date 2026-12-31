import type { Meta, StoryObj } from '@storybook/react-native'
import { StyleSheet, View } from 'react-native'
import { expect } from 'storybook/test'
import { Avatar } from 'touchmade/avatar'
import { DirectionProvider } from 'touchmade/direction'

const meta = {
  title: 'Avatar plan label',
  component: PlanLabels,
} satisfies Meta<typeof PlanLabels>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

function PlanLabels() {
  return (
    <View style={styles.labels}>
      <Avatar entrance="none" name="At the end" plan="Pro" planForm="label" />
      <Avatar
        entrance="none"
        name="At the start"
        plan="Pro"
        planCorner="start"
        planForm="label"
      />
    </View>
  )
}

function showRightToLeft() {
  return (
    <DirectionProvider direction="rtl" entrance="none">
      <PlanLabels />
    </DirectionProvider>
  )
}

function measureMiddle(element: HTMLElement) {
  const { left, width } = element.getBoundingClientRect()

  return left + width / 2
}

function measureLabelsFromTheMiddle(canvas: PlayStep['canvas']) {
  const avatars = canvas.getAllByRole('img')
  const labels = canvas.getAllByText('Pro')

  return labels.map(function measureOne(label, place) {
    const avatar = avatars[place]

    if (avatar == null) {
      throw new Error('A label has no avatar.')
    }

    return measureMiddle(label) - measureMiddle(avatar)
  })
}

async function findLabelsLeftToRight({ canvas }: PlayStep) {
  const [atTheEnd, atTheStart] = measureLabelsFromTheMiddle(canvas)

  await expect(atTheEnd).toBeGreaterThan(0)
  await expect(atTheStart).toBeLessThan(0)
}

async function findLabelsRightToLeft({ canvas }: PlayStep) {
  const [atTheEnd, atTheStart] = measureLabelsFromTheMiddle(canvas)

  await expect(atTheEnd).toBeLessThan(0)
  await expect(atTheStart).toBeGreaterThan(0)
}

export const LabelLiesInItsCorner: Story = {
  play: findLabelsLeftToRight,
}

export const LabelLiesInItsCornerRightToLeft: Story = {
  render: showRightToLeft,
  play: findLabelsRightToLeft,
}

const styles = StyleSheet.create({
  labels: {
    gap: 40,
    padding: 40,
  },
})
