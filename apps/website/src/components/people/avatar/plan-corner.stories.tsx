import type { Meta, StoryObj } from '@storybook/react-native'
import { StyleSheet, View } from 'react-native'
import { expect, waitFor } from 'storybook/test'
import { Avatar, type PlanLook } from 'touchmade/avatar'
import { DirectionProvider } from 'touchmade/direction'
import { eclipsePlans } from 'touchmade/plan-eclipse'
import { labelPlans } from 'touchmade/plan-label'

const meta = {
  title: 'Avatar plan corner',
  component: PlansInBothCorners,
  args: { planLook: labelPlans },
} satisfies Meta<typeof PlansInBothCorners>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

interface PlansInBothCornersProps {
  planLook: PlanLook
}

// Large, so an eclipse writes the plan too.
function PlansInBothCorners({ planLook }: PlansInBothCornersProps) {
  return (
    <View style={styles.avatars}>
      <Avatar
        entrance="none"
        name="At the end"
        plan="PRO"
        planLook={planLook}
        size="xl"
      />
      <Avatar
        entrance="none"
        name="At the start"
        plan="PRO"
        planCorner="start"
        planLook={planLook}
        size="xl"
      />
    </View>
  )
}

function showRightToLeft(props: PlansInBothCornersProps) {
  return (
    <DirectionProvider direction="rtl" entrance="none">
      <PlansInBothCorners {...props} />
    </DirectionProvider>
  )
}

function measureMiddle(element: HTMLElement) {
  const { left, width } = element.getBoundingClientRect()

  return left + width / 2
}

function measureWordsFromTheMiddle(canvas: PlayStep['canvas']) {
  const avatars = canvas.getAllByRole('img')
  const words = canvas.getAllByText('PRO')

  return words.map(function measureOne(word, place) {
    const avatar = avatars[place]

    if (avatar == null) {
      throw new Error('A plan has no avatar.')
    }

    return measureMiddle(word) - measureMiddle(avatar)
  })
}

async function findPlansLeftToRight({ canvas }: PlayStep) {
  await waitFor(async function plansHaveLanded() {
    const [atTheEnd, atTheStart] = measureWordsFromTheMiddle(canvas)

    await expect(atTheEnd).toBeGreaterThan(0)
    await expect(atTheStart).toBeLessThan(0)
  })
}

async function findPlansRightToLeft({ canvas }: PlayStep) {
  await waitFor(async function plansHaveLanded() {
    const [atTheEnd, atTheStart] = measureWordsFromTheMiddle(canvas)

    await expect(atTheEnd).toBeLessThan(0)
    await expect(atTheStart).toBeGreaterThan(0)
  })
}

export const LabelLiesInItsCorner: Story = {
  play: findPlansLeftToRight,
}

export const LabelLiesInItsCornerRightToLeft: Story = {
  render: showRightToLeft,
  play: findPlansRightToLeft,
}

export const EclipseRisesToItsCorner: Story = {
  args: { planLook: eclipsePlans },
  play: findPlansLeftToRight,
}

export const EclipseRisesToItsCornerRightToLeft: Story = {
  args: { planLook: eclipsePlans },
  render: showRightToLeft,
  play: findPlansRightToLeft,
}

const styles = StyleSheet.create({
  avatars: {
    gap: 40,
    padding: 40,
  },
})
