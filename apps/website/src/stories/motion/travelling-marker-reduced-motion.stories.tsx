import type { Meta, StoryObj } from '@storybook/react-native'
import { useState } from 'react'
import { AccessibilityInfo } from 'react-native'
import { expect, screen, spyOn, waitFor } from 'storybook/test'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from 'touchmade/dropdown-menu'
import { Switch } from 'touchmade/switch'
import { wait, waitForFrame } from '@/stories/steps/wait'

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

async function jumpToOn({ canvas }: PlayStep) {
  await wait(settingArrivesWithin)

  const track = canvas.getByRole('switch')
  const leftWhenOff = readThumbLeft(track)

  track.click()
  await waitForFrame()
  await waitForFrame()

  const firstLeft = readThumbLeft(track)

  await wait(600)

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
  await wait(settingArrivesWithin)

  canvas.getByRole('button', { name: MENU_WORDS.open }).click()

  const choice = await screen.findByRole('menuitem')

  await waitForFrame()
  await waitForFrame()
  choice.click()

  await waitFor(function expectClosed() {
    expect(screen.queryByRole('menuitem')).toBeNull()
  })
  await expect(document.querySelector('body > [inert]')).toBeNull()
}

export const JumpsToItsPlace: Story = { play: jumpToOn }

export const MenuIsGoneAtOnce: Story = { render: CalmMenu, play: closeAtOnce }
