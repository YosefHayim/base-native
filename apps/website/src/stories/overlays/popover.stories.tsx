import type { Meta, StoryObj } from '@storybook/react-native'
import { ScrollView, StyleSheet, Text, View } from 'react-native'
import { expect, screen, waitFor } from 'storybook/test'
import { design } from 'touchmade/design'
import {
  Popover,
  PopoverAnchor,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from 'touchmade/popover'

import copy from '@/copy/popover.json'

interface PopoverStoryProps {
  defaultOpen: boolean
}

const triggerBorderWidth = 1

const LONG_PAGE = 'Long page'
const LONG_TEXT_HEIGHT = 1500

const styles = StyleSheet.create({
  page: {
    height: 400,
  },
  longText: {
    height: LONG_TEXT_HEIGHT,
  },
  trigger: {
    backgroundColor: design.background,
    borderColor: design.border,
    borderRadius: design.radiusMedium,
    borderWidth: triggerBorderWidth,
    justifyContent: 'center',
    minHeight: design.controlHeight,
    paddingHorizontal: design.buttonPaddingSmall,
  },
  triggerLabel: {
    color: design.foreground,
    fontSize: design.labelSize,
    fontWeight: '500',
  },
})

function PopoverStory({ defaultOpen }: PopoverStoryProps) {
  return (
    <Popover defaultOpen={defaultOpen}>
      <PopoverAnchor>
        <PopoverTrigger style={styles.trigger}>
          <Text style={styles.triggerLabel}>{copy.trigger}</Text>
        </PopoverTrigger>
      </PopoverAnchor>

      <PopoverContent>
        <PopoverHeader>
          <PopoverTitle>{copy.popoverTitle}</PopoverTitle>
          <PopoverDescription>{copy.popoverDescription}</PopoverDescription>
        </PopoverHeader>
      </PopoverContent>
    </Popover>
  )
}

const meta = {
  title: 'Popover',
  component: PopoverStory,
  args: {
    defaultOpen: false,
  },
} satisfies Meta<typeof PopoverStory>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function openTheCard({ canvas, userEvent }: PlayStep) {
  const trigger = canvas.getByRole('button', { name: copy.trigger })

  await userEvent.click(trigger)

  await expect(screen.getByText(copy.popoverTitle)).toBeVisible()
}

export const Closed: Story = {
  play: openTheCard,
}

function ScrolledPage() {
  return (
    <ScrollView accessibilityLabel={LONG_PAGE} style={styles.page}>
      <View style={styles.longText} />
      <PopoverStory defaultOpen={false} />
      <View style={styles.longText} />
    </ScrollView>
  )
}

async function opensNextToItsButton(step: PlayStep) {
  const { canvas, userEvent } = step
  const page = canvas.getByLabelText(LONG_PAGE)
  const trigger = canvas.getByRole('button', { name: copy.trigger })

  await openTheCard(step)
  await userEvent.keyboard('{Escape}')

  await waitFor(async function isClosedAgain() {
    await expect(screen.queryByText(copy.popoverTitle)).toBeNull()
  })

  // The first click brought the button to the middle, so this moves it to the top.
  page.scrollTop = LONG_TEXT_HEIGHT

  await userEvent.click(trigger)

  await waitFor(async function isBelowTheButton() {
    const button = trigger.getBoundingClientRect()
    const title = screen.getByText(copy.popoverTitle).getBoundingClientRect()
    const distance = title.top - button.bottom

    await expect(distance).toBeGreaterThan(0)
    await expect(distance).toBeLessThan(60)
  })
}

export const InAScrolledPage: Story = {
  render: ScrolledPage,
  play: opensNextToItsButton,
}

export const Open: Story = {
  args: {
    defaultOpen: true,
  },
}
