import type { Meta, StoryObj } from '@storybook/react-native'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from 'base-native/dropdown-menu'
import { Switch } from 'base-native/switch'
import { useState } from 'react'
import { AccessibilityInfo } from 'react-native'
import { expect, screen, spyOn, waitFor } from 'storybook/test'

const settingArrivesWithin = 100

const MENU_WORDS = { open: 'More', choice: 'Archive' }

function CalmSwitch() {
  const [isOn, setIsOn] = useState(false)

  return <Switch checked={isOn} onCheckedChange={setIsOn} />
}

const meta = {
  title: 'Travelling marker with reduced motion',
  component: CalmSwitch,
  // The controls ask the phone only once, so this story has a file of its own.
  beforeEach() {
    spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockResolvedValue(true)
  },
} satisfies Meta<typeof CalmSwitch>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

function readThumbLeft(track: Element): number {
  const thumb = track.querySelector('[aria-hidden=true] > *')

  if (thumb == null) {
    throw new Error('The switch has no thumb.')
  }

  return thumb.getBoundingClientRect().left
}

function waitForPicture() {
  return new Promise(function waitForFrame(resolve) {
    requestAnimationFrame(resolve)
  })
}

async function jumpToOn({ canvas }: PlayStep) {
  await new Promise(function waitForSetting(resolve) {
    setTimeout(resolve, settingArrivesWithin)
  })

  const track = canvas.getByRole('switch')
  const leftWhenOff = readThumbLeft(track)

  track.click()
  await waitForPicture()
  await waitForPicture()

  const firstLeft = readThumbLeft(track)

  await new Promise(function waitForEndOfMovement(resolve) {
    setTimeout(resolve, 600)
  })

  await expect(firstLeft).toBeGreaterThan(leftWhenOff)
  await expect(readThumbLeft(track)).toBe(firstLeft)
}

function CalmMenu() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger>{MENU_WORDS.open}</DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuItem>{MENU_WORDS.choice}</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

async function closeAtOnce({ canvas }: PlayStep) {
  await new Promise(function waitForSetting(resolve) {
    setTimeout(resolve, settingArrivesWithin)
  })

  canvas.getByRole('button', { name: MENU_WORDS.open }).click()

  const choice = await screen.findByRole('menuitem')

  await waitForPicture()
  await waitForPicture()
  choice.click()

  await waitFor(function expectClosed() {
    expect(screen.queryByRole('menuitem')).toBeNull()
  })
  await expect(document.querySelector('body > [inert]')).toBeNull()
}

export const JumpsToItsPlace: Story = { play: jumpToOn }

export const MenuIsGoneAtOnce: Story = { render: CalmMenu, play: closeAtOnce }
