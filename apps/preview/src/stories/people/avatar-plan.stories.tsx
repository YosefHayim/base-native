import type { Meta, StoryObj } from '@storybook/react-native'
import { useState } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { expect, waitFor } from 'storybook/test'
import {
  Avatar,
  AvatarBadge,
  AvatarFallback,
  AvatarGroup,
  type PlanLook,
} from 'touchmade/avatar'
import { DirectionProvider } from 'touchmade/direction'
import { eclipsePlans } from 'touchmade/plan-eclipse'
import { labelPlans } from 'touchmade/plan-label'
import { markPlans } from 'touchmade/plan-mark'
import { ringPlans } from 'touchmade/plan-ring'

import copy from '@/copy/avatar.json'
import { AvatarPlanExamples } from '@/examples/people/avatar-plan-examples'

const meta = {
  title: 'Avatar plan',
  component: AvatarPlanExamples,
} satisfies Meta<typeof AvatarPlanExamples>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

const EVERY_SIZE = ['sm', 'md', 'lg', 'xl'] as const
// The three looks that lie in the upper corner. The others go around.
const CORNER_LOOKS: readonly PlanLook[] = [markPlans, ringPlans, labelPlans]
const LONG_PLAN = 'Professional teacher'
const UNREAD_NUMBER = '3'

function showPlansToHear() {
  return (
    <View>
      <Avatar
        entrance="none"
        name="Maya Cohen"
        plan="Pro"
        presence="online"
        size="sm"
      />
      <Avatar
        entrance="none"
        name="Omar Haddad"
        plan="Pro"
        planState="paymentFailed"
      />
      <Avatar
        entrance="none"
        name="Noa Kim"
        ownPicture
        plan="Pro"
        planState="paymentFailed"
      />
      <Avatar entrance="none" plan="Pro">
        <AvatarFallback>{copy.fallbackLetters}</AvatarFallback>
      </Avatar>
    </View>
  )
}

async function hearPlans({ canvas }: PlayStep) {
  await expect(
    canvas.getByRole('img', { name: 'Maya Cohen, Pro, Online' }),
  ).toBeVisible()
  await expect(canvas.getByRole('img', { name: 'Omar Haddad' })).toBeVisible()
  await expect(
    canvas.getByRole('img', { name: 'Noa Kim, Pro, payment failed' }),
  ).toBeVisible()
  await expect(canvas.getByRole('img', { name: 'Pro' })).toBeVisible()
}

export const PlanIsSaidWithNameAndPresence: Story = {
  render: showPlansToHear,
  play: hearPlans,
}

function showPaidAndOnline() {
  return (
    <View style={styles.everySize}>
      {CORNER_LOOKS.map(function showLook(planLook) {
        return EVERY_SIZE.map(function showSize(size) {
          return (
            <Avatar
              entrance="none"
              key={size}
              name={`${planLook.name} ${size}`}
              plan={LONG_PLAN}
              planLook={planLook}
              presence="online"
              size={size}
            />
          )
        })
      })}
    </View>
  )
}

function showPaidAndOnlineRightToLeft() {
  return (
    <DirectionProvider direction="rtl" entrance="none">
      {showPaidAndOnline()}
    </DirectionProvider>
  )
}

// The presence is the last drawing, and the plan lies in the layer before it.
async function findBothMarks({ canvas }: PlayStep) {
  const avatars = canvas.getAllByRole('img')

  await expect(avatars).toHaveLength(CORNER_LOOKS.length * EVERY_SIZE.length)

  for (const avatar of avatars) {
    const presenceBox = avatar.lastElementChild?.getBoundingClientRect()
    const planLayer = avatar.lastElementChild?.previousElementSibling
    const planBox =
      planLayer?.firstElementChild?.lastElementChild?.getBoundingClientRect()
    const avatarHeight = avatar.getBoundingClientRect().height

    await expect(planBox?.width).toBeGreaterThan(0)
    await expect(planBox?.bottom).toBeLessThanOrEqual(presenceBox?.top ?? 0)
    await expect(planBox?.height).toBeLessThan(avatarHeight)
  }
}

export const PaidAndOnlineNeverCoverEachOther: Story = {
  render: showPaidAndOnline,
  play: findBothMarks,
}

export const PaidAndOnlineRightToLeft: Story = {
  render: showPaidAndOnlineRightToLeft,
  play: findBothMarks,
}

function showUnreadNumber() {
  return (
    <Avatar
      entrance="none"
      name="Maya Levin"
      plan="Pro"
      planCorner="start"
      size="lg"
    >
      <AvatarBadge style={styles.unreadNumber}>{UNREAD_NUMBER}</AvatarBadge>
    </Avatar>
  )
}

async function findThePlanInTheOtherCorner({ canvas }: PlayStep) {
  const avatar = canvas.getByRole('img', { name: 'Maya Levin, Pro' })
  const mark = avatar.lastElementChild?.querySelector('svg')
  const number = canvas.getByText(UNREAD_NUMBER)

  await expect(mark?.getBoundingClientRect().right).toBeLessThanOrEqual(
    number.getBoundingClientRect().left,
  )
}

export const PlanLeavesTheCornerToAnUnreadNumber: Story = {
  render: showUnreadNumber,
  play: findThePlanInTheOtherCorner,
}

function PlanThatArrivesLater() {
  const [plan, setPlan] = useState<string>()

  function receivePlan() {
    setPlan('Pro')
  }

  return (
    <View style={styles.avatarBesideButton}>
      <Avatar
        entrance="none"
        name="Maya Levin"
        plan={plan}
        planLook={eclipsePlans}
        size="xl"
      />
      <Pressable accessibilityRole="button" onPress={receivePlan}>
        <Text>Load the plan</Text>
      </Pressable>
    </View>
  )
}

function showLatePlan() {
  return <PlanThatArrivesLater />
}

async function receivePlanWithoutAJump({ canvas, userEvent }: PlayStep) {
  const button = canvas.getByRole('button', { name: 'Load the plan' })
  const avatar = canvas.getByRole('img', { name: 'Maya Levin' })
  const buttonPlace = button.getBoundingClientRect()
  const avatarPlace = avatar.getBoundingClientRect()

  await userEvent.click(button)

  await waitFor(async function planIsThere() {
    await expect(avatar).toHaveAccessibleName('Maya Levin, Pro')
  })
  await expect(button.getBoundingClientRect()).toEqual(buttonPlace)
  await expect(avatar.getBoundingClientRect()).toEqual(avatarPlace)
}

export const NothingMovesWhenThePlanArrives: Story = {
  render: showLatePlan,
  play: receivePlanWithoutAJump,
}

function showGroupOfPayers() {
  return (
    <AvatarGroup>
      <Avatar entrance="none" name="Maya Levin" plan="Pro" />
      <Avatar entrance="none" name="Omar Haddad" plan="Pro" />
    </AvatarGroup>
  )
}

async function findNoPlanInGroup({ canvas }: PlayStep) {
  await expect(canvas.getByRole('img', { name: 'Maya Levin' })).toBeVisible()
  await expect(canvas.getByRole('img', { name: 'Omar Haddad' })).toBeVisible()
}

export const GroupShowsNoPlan: Story = {
  render: showGroupOfPayers,
  play: findNoPlanInGroup,
}

const styles = StyleSheet.create({
  everySize: {
    gap: 40,
    padding: 40,
  },
  unreadNumber: {
    top: 0,
  },
  avatarBesideButton: {
    flexDirection: 'row',
  },
})
