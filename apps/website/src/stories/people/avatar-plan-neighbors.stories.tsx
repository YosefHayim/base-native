import type { Meta, StoryObj } from '@storybook/react-native'
import { StyleSheet, View } from 'react-native'
import { expect } from 'storybook/test'
import { Avatar } from 'touchmade/avatar'
import { DirectionProvider } from 'touchmade/direction'
import { labelPlans } from 'touchmade/plan-label'

const EVERY_SIZE = ['sm', 'md', 'lg', 'xl'] as const
const SHORT_AND_LONG_PLANS = ['Pro', 'TEAM', 'Business', 'Professional teacher']
const ROOM_BETWEEN_PEOPLE = 8

const meta = {
  title: 'Avatar plan neighbors',
  component: PeopleSideBySide,
} satisfies Meta<typeof PeopleSideBySide>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

function PeopleSideBySide() {
  return (
    <View style={styles.rows}>
      {EVERY_SIZE.map(function showRow(size) {
        return (
          <View key={size} style={styles.sideBySide}>
            {SHORT_AND_LONG_PLANS.map(function showPerson(plan) {
              return (
                <Avatar
                  entrance="none"
                  key={plan}
                  name={size}
                  plan={plan}
                  planLook={labelPlans}
                  size={size}
                />
              )
            })}
          </View>
        )
      })}
    </View>
  )
}

function showRightToLeft() {
  return (
    <DirectionProvider direction="rtl" entrance="none">
      <PeopleSideBySide />
    </DirectionProvider>
  )
}

async function findNoCoveredNeighbor({ canvas }: PlayStep) {
  for (const size of EVERY_SIZE) {
    for (const plan of SHORT_AND_LONG_PLANS) {
      const avatar = canvas.getByRole('img', { name: `${size}, ${plan}` })
      const avatarBox = avatar.getBoundingClientRect()
      const planLayer = avatar.lastElementChild
      const planBox =
        planLayer?.firstElementChild?.lastElementChild?.getBoundingClientRect()

      await expect(planBox?.width).toBeGreaterThan(0)
      await expect(planBox?.left).toBeGreaterThan(
        avatarBox.left - ROOM_BETWEEN_PEOPLE,
      )
      await expect(planBox?.right).toBeLessThan(
        avatarBox.right + ROOM_BETWEEN_PEOPLE,
      )
    }
  }
}

export const LabelNeverCoversTheNextPerson: Story = {
  play: findNoCoveredNeighbor,
}

export const LabelNeverCoversTheNextPersonRightToLeft: Story = {
  render: showRightToLeft,
  play: findNoCoveredNeighbor,
}

const styles = StyleSheet.create({
  rows: {
    gap: 40,
    padding: 40,
  },
  sideBySide: {
    flexDirection: 'row',
    gap: ROOM_BETWEEN_PEOPLE,
  },
})
