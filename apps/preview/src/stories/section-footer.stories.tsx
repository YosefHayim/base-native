import type { Meta, StoryObj } from '@storybook/react-native'
import { Button } from 'base-native/button'
import { design } from 'base-native/design'
import { SectionFooter } from 'base-native/section-footer'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { expect, waitFor } from 'storybook/test'

import copy from '@/copy/section-footer.json'

interface FooterButton {
  id: string
  label: string
  onPress: (() => void) | null
  variant: 'primary' | 'secondary'
}

interface ActionsFooterProps {
  card: boolean
}

interface GroupedFooterProps {
  card: boolean
}

interface SavedNoteProps {
  note: string | null
}

const leadingButtons: readonly FooterButton[] = [
  {
    id: 'earlier',
    label: copy.earlier,
    onPress: null,
    variant: 'secondary',
  },
  {
    id: 'review',
    label: copy.review,
    onPress: null,
    variant: 'secondary',
  },
]

const trailingButtons: readonly FooterButton[] = [
  {
    id: 'leave',
    label: copy.leave,
    onPress: null,
    variant: 'secondary',
  },
  {
    id: 'keep',
    label: copy.keep,
    onPress: null,
    variant: 'primary',
  },
]

function showFooterButton(button: FooterButton) {
  const onPress = button.onPress
  const isPressMissing = onPress == null

  if (isPressMissing) {
    return (
      <Button key={button.id} label={button.label} variant={button.variant} />
    )
  }

  return (
    <Button
      key={button.id}
      label={button.label}
      onPress={onPress}
      variant={button.variant}
    />
  )
}

function SavedNote({ note }: SavedNoteProps) {
  const isNoteMissing = note == null

  if (isNoteMissing) {
    return null
  }

  return <Text style={looks.note}>{note}</Text>
}

function ActionsFooter({ card }: ActionsFooterProps) {
  const [keptNote, setKeptNote] = useState<string | null>(null)

  function handleKeepPress() {
    setKeptNote(copy.keptNote)
  }

  const actionButtons: readonly FooterButton[] = [
    {
      id: 'leave',
      label: copy.leave,
      onPress: null,
      variant: 'secondary',
    },
    {
      id: 'keep',
      label: copy.keep,
      onPress: handleKeepPress,
      variant: 'primary',
    },
  ]

  return (
    <View style={looks.frame}>
      <SectionFooter.Root card={card}>
        <SavedNote note={keptNote} />

        <SectionFooter.Actions>
          {actionButtons.map(showFooterButton)}
        </SectionFooter.Actions>
      </SectionFooter.Root>
    </View>
  )
}

function GroupedFooter({ card }: GroupedFooterProps) {
  return (
    <View style={looks.frame}>
      <SectionFooter.Root card={card}>
        <View style={looks.leading}>
          {leadingButtons.map(showFooterButton)}
        </View>

        <SectionFooter.Actions>
          {trailingButtons.map(showFooterButton)}
        </SectionFooter.Actions>
      </SectionFooter.Root>
    </View>
  )
}

function PageGroupedFooter() {
  return <GroupedFooter card={false} />
}

function CardGroupedFooter() {
  return <GroupedFooter card={true} />
}

const meta = {
  title: 'Section footer',
  component: ActionsFooter,
  args: {
    card: false,
  },
} satisfies Meta<typeof ActionsFooter>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function keepTheSection({ canvas, userEvent }: PlayStep) {
  const keepButton = canvas.getByRole('button', { name: copy.keep })
  const missingNote = canvas.queryByText(copy.keptNote)

  await expect(missingNote).toBeNull()

  await userEvent.click(keepButton)

  async function showKeptNote() {
    const keptLine = canvas.getByText(copy.keptNote)

    await expect(keptLine).toBeVisible()
  }

  await waitFor(showKeptNote)
}

export const Actions: Story = {
  play: keepTheSection,
}

export const ButtonGroup: Story = {
  render: PageGroupedFooter,
}

export const Card: Story = {
  args: {
    card: true,
  },
}

export const CardButtonGroup: Story = {
  render: CardGroupedFooter,
}

const looks = StyleSheet.create({
  frame: {
    width: design.dialogMaxWidth,
  },
  leading: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: design.actionGap,
  },
  note: {
    color: design.mutedForeground,
    fontSize: design.labelSize,
  },
})
