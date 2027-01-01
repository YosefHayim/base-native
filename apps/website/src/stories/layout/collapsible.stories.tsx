import type { Meta, StoryObj } from '@storybook/react-native'
import { StyleSheet, Text } from 'react-native'
import { expect } from 'storybook/test'
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from 'touchmade/collapsible'
import { design } from 'touchmade/design'

import copy from '@/copy/collapsible.json'

interface CollapsibleStoryProps {
  defaultOpen: boolean
  disabled: boolean
}

const triggerBorderWidth = 1

const styles = StyleSheet.create({
  panel: {
    maxWidth: design.dialogMaxWidth,
  },
  trigger: {
    backgroundColor: design.background,
    borderColor: design.border,
    borderRadius: design.radiusMedium,
    borderWidth: triggerBorderWidth,
    paddingHorizontal: design.buttonPaddingSmall,
  },
  triggerLabel: {
    color: design.foreground,
    fontSize: design.labelSize,
    fontWeight: '500',
  },
  line: {
    color: design.foreground,
    fontSize: design.bodySize,
  },
})

function CollapsibleStory({ defaultOpen, disabled }: CollapsibleStoryProps) {
  return (
    <Collapsible
      defaultOpen={defaultOpen}
      disabled={disabled}
      style={styles.panel}
    >
      <CollapsibleTrigger style={styles.trigger}>
        <Text style={styles.triggerLabel}>{copy.trigger}</Text>
      </CollapsibleTrigger>

      <CollapsibleContent>
        <Text style={styles.line}>{copy.line}</Text>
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
