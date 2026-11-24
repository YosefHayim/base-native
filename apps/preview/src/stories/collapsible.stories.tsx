import type { Meta, StoryObj } from '@storybook/react-native'
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from 'base-native/collapsible'
import { theme } from 'base-native/theme'
import { StyleSheet, Text } from 'react-native'
import { expect } from 'storybook/test'

import copy from '@/copy/collapsible.json'

interface CollapsibleStoryProps {
  defaultOpen: boolean
  disabled: boolean
}

const triggerBorderWidth = 1

const looks = StyleSheet.create({
  panel: {
    maxWidth: theme.dialogMaxWidth,
  },
  trigger: {
    backgroundColor: theme.background,
    borderColor: theme.border,
    borderRadius: theme.radiusMedium,
    borderWidth: triggerBorderWidth,
    paddingHorizontal: theme.buttonPaddingSmall,
  },
  triggerLabel: {
    color: theme.foreground,
    fontSize: theme.labelSize,
    fontWeight: '500',
  },
  line: {
    color: theme.foreground,
    fontSize: theme.bodySize,
  },
})

function CollapsibleStory({ defaultOpen, disabled }: CollapsibleStoryProps) {
  return (
    <Collapsible
      defaultOpen={defaultOpen}
      disabled={disabled}
      style={looks.panel}
    >
      <CollapsibleTrigger style={looks.trigger}>
        <Text style={looks.triggerLabel}>{copy.trigger}</Text>
      </CollapsibleTrigger>

      <CollapsibleContent>
        <Text style={looks.line}>{copy.line}</Text>
      </CollapsibleContent>
    </Collapsible>
  )
}

const meta = {
  title: 'Collapsible',
  component: CollapsibleStory,
  args: {
    defaultOpen: false,
    disabled: false,
  },
} satisfies Meta<typeof CollapsibleStory>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function openTheNote({ canvas, userEvent }: PlayStep) {
  const trigger = canvas.getByRole('button', { name: copy.trigger })

  await userEvent.click(trigger)

  await expect(canvas.getByText(copy.line)).toBeVisible()
}

export const Closed: Story = {
  play: openTheNote,
}

export const Open: Story = {
  args: {
    defaultOpen: true,
  },
}

export const Disabled: Story = {
  args: {
    disabled: true,
  },
}
