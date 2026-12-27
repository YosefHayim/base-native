import type { Meta, StoryObj } from '@storybook/react-native'
import { Button } from 'base-native/button'
import { design } from 'base-native/design'
import {
  ContentDivider,
  Separator,
  type SeparatorOrientation,
} from 'base-native/separator'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { expect, waitFor } from 'storybook/test'

import copy from '@/copy/separator.json'

interface SeparatorStoryProps {
  label: string
  orientation: SeparatorOrientation
}

interface InsertedNoteProps {
  note: string | null
}

function SeparatorStory({ label, orientation }: SeparatorStoryProps) {
  const isVertical = orientation == 'vertical'

  if (isVertical) {
    return (
      <View style={looks.hairline}>
        <Text style={looks.label}>{label}</Text>
        <Separator orientation={orientation} />
      </View>
    )
  }

  return (
    <View style={looks.hairline}>
      <Text style={looks.label}>{label}</Text>
      <View style={looks.line}>
        <Separator orientation={orientation} />
      </View>
    </View>
  )
}

function InsertedNote({ note }: InsertedNoteProps) {
  const isNoteMissing = note == null

  if (isNoteMissing) {
    return null
  }

  return <Text style={looks.note}>{note}</Text>
}

function SingleLineDivider() {
  const [insertedNote, setInsertedNote] = useState<string | null>(null)

  function handleInsertPress() {
    setInsertedNote(copy.insertedNote)
  }

  return (
    <View style={looks.divider}>
      <ContentDivider variant="singleLine">
        <Button
          label={copy.insert}
          onPress={handleInsertPress}
          variant="outline"
        />
      </ContentDivider>
      <InsertedNote note={insertedNote} />
    </View>
  )
}

function DualLineDivider() {
  return (
    <View style={looks.divider}>
      <ContentDivider variant="dualLine">
        <Text style={looks.label}>{copy.earlierLabel}</Text>
      </ContentDivider>
    </View>
  )
}

function BackgroundFillDivider() {
  return (
    <View style={looks.divider}>
      <ContentDivider variant="backgroundFill">
        <Text style={looks.bandLabel}>{copy.pinnedLabel}</Text>
      </ContentDivider>
    </View>
  )
}

function showSingleLine() {
  return <SingleLineDivider />
}

const storyWidth = 240

const looks = StyleSheet.create({
  hairline: {
    width: storyWidth,
    flexDirection: 'row',
    alignItems: 'center',
    gap: design.actionGap,
  },
  line: {
    flex: 1,
    justifyContent: 'center',
  },
  label: {
    color: design.foreground,
    fontSize: design.labelSize,
  },
  divider: {
    width: design.dialogMaxWidth,
    gap: design.actionGap,
  },
  bandLabel: {
    color: design.secondaryForeground,
    fontSize: design.labelSize,
  },
  note: {
    color: design.mutedForeground,
    fontSize: design.labelSize,
  },
})

const meta = {
  title: 'Separator',
  component: SeparatorStory,
  args: {
    label: copy.horizontal,
    orientation: 'horizontal',
  },
} satisfies Meta<typeof SeparatorStory>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function pressInsert({ canvas, userEvent }: PlayStep) {
  const missingNote = canvas.queryByText(copy.insertedNote)

  await expect(missingNote).toBeNull()

  const insertButton = canvas.getByRole('button', { name: copy.insert })

  await userEvent.click(insertButton)

  async function showInsertedNote() {
    const insertedNote = canvas.getByText(copy.insertedNote)

    await expect(insertedNote).toBeVisible()
  }

  await waitFor(showInsertedNote)
}

export const Horizontal: Story = {}

export const Vertical: Story = {
  args: {
    label: copy.vertical,
    orientation: 'vertical',
  },
}

export const SingleLine: Story = {
  render: showSingleLine,
  play: pressInsert,
}

export const DualLine: Story = {
  render: DualLineDivider,
}

export const BackgroundFill: Story = {
  render: BackgroundFillDivider,
}
