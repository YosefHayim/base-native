import type { Meta, StoryObj } from '@storybook/react-native'
import { design } from 'base-native/design'
import {
  SectionHeader,
  type SectionHeaderAction,
  type SectionHeaderLayout,
  type SectionHeaderSearch,
  type SectionHeaderTab,
} from 'base-native/section-header'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { expect, waitFor } from 'storybook/test'

import copy from '@/copy/section-header.json'

const pairActions: readonly SectionHeaderAction[] = [
  {
    id: 'export',
    label: copy.secondary,
    variant: 'secondary',
  },
  {
    id: 'invite',
    label: copy.primary,
    variant: 'primary',
  },
]

const rangeActions: readonly SectionHeaderAction[] = [
  {
    id: 'year',
    label: copy.rangeYear,
    variant: 'outline',
  },
  {
    id: 'month',
    label: copy.rangeMonth,
    variant: 'outline',
  },
  {
    id: 'week',
    label: copy.rangeWeek,
    variant: 'outline',
  },
]

const noteActions: readonly SectionHeaderAction[] = [
  {
    id: 'note',
    label: copy.labelAction,
    variant: 'primary',
  },
]

const emptyActions: readonly SectionHeaderAction[] = []

const rosterTabs: readonly SectionHeaderTab[] = [
  { id: 'everyone', label: copy.tabEveryone },
  { id: 'cooks', label: copy.tabCooks },
  { id: 'guests', label: copy.tabGuests },
]

const personSearch: SectionHeaderSearch = {
  label: copy.searchLabel,
  placeholder: copy.searchPlaceholder,
}

interface HeaderStoryFields {
  actions: readonly SectionHeaderAction[]
  layout: SectionHeaderLayout
  requiredMark: string | null
  search: SectionHeaderSearch | null
  supporting: string
  tabs: readonly SectionHeaderTab[] | null
  title: string
}

function showHeader(fields: HeaderStoryFields) {
  return (
    <SectionHeader
      actions={fields.actions}
      layout={fields.layout}
      requiredMark={fields.requiredMark}
      search={fields.search}
      description={fields.supporting}
      tabs={fields.tabs}
      title={fields.title}
    />
  )
}

function showConfirmation(hasOpenedInvite: boolean) {
  const isStillClosed = hasOpenedInvite == false

  if (isStillClosed) {
    return null
  }

  return <Text style={looks.confirmation}>{copy.confirmation}</Text>
}

function SectionHeaderButtons() {
  const [hasOpenedInvite, setHasOpenedInvite] = useState(false)

  function markInviteOpened() {
    setHasOpenedInvite(true)
  }

  const inviteActions: readonly SectionHeaderAction[] = [
    {
      id: 'export',
      label: copy.secondary,
      variant: 'secondary',
    },
    {
      id: 'invite',
      label: copy.primary,
      onPress: markInviteOpened,
      variant: 'primary',
    },
  ]

  const header = showHeader({
    actions: inviteActions,
    layout: 'buttons',
    requiredMark: null,
    search: null,
    supporting: copy.supporting,
    tabs: null,
    title: copy.sectionTitle,
  })

  const confirmationLine = showConfirmation(hasOpenedInvite)

  return (
    <View style={looks.buttonsStory}>
      {header}
      {confirmationLine}
    </View>
  )
}

function showSectionHeaderSearch() {
  return showHeader({
    actions: emptyActions,
    layout: 'search',
    requiredMark: null,
    search: personSearch,
    supporting: copy.supporting,
    tabs: null,
    title: copy.sectionTitle,
  })
}

function SectionHeaderButtonGroup() {
  return showHeader({
    actions: rangeActions,
    layout: 'buttonGroup',
    requiredMark: null,
    search: null,
    supporting: copy.supporting,
    tabs: null,
    title: copy.sectionTitle,
  })
}

function SectionHeaderButtonsTabs() {
  return showHeader({
    actions: pairActions,
    layout: 'buttonsTabs',
    requiredMark: null,
    search: null,
    supporting: copy.supporting,
    tabs: rosterTabs,
    title: copy.sectionTitle,
  })
}

function SectionHeaderSearchTabs() {
  return showHeader({
    actions: emptyActions,
    layout: 'searchTabs',
    requiredMark: null,
    search: personSearch,
    supporting: copy.supporting,
    tabs: rosterTabs,
    title: copy.sectionTitle,
  })
}

function SectionHeaderButtonGroupTabs() {
  return showHeader({
    actions: rangeActions,
    layout: 'buttonGroupTabs',
    requiredMark: null,
    search: null,
    supporting: copy.supporting,
    tabs: rosterTabs,
    title: copy.sectionTitle,
  })
}

function SectionHeaderLabel() {
  return showHeader({
    actions: noteActions,
    layout: 'label',
    requiredMark: copy.requiredMark,
    search: null,
    supporting: copy.labelDescription,
    tabs: null,
    title: copy.labelTitle,
  })
}

const meta = {
  title: 'Section header',
  component: SectionHeaderButtons,
} satisfies Meta<typeof SectionHeaderButtons>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function pressInvite({ canvas, userEvent }: PlayStep) {
  const inviteButton = canvas.getByRole('button', { name: copy.primary })

  await userEvent.click(inviteButton)

  async function showConfirmationLine() {
    const confirmationLine = canvas.getByText(copy.confirmation)

    await expect(confirmationLine).toBeVisible()
  }

  await waitFor(showConfirmationLine)
}

export const Buttons: Story = {
  play: pressInvite,
}

export const Search: Story = {
  render: showSectionHeaderSearch,
}

export const ButtonGroup: Story = {
  render: SectionHeaderButtonGroup,
}

export const ButtonsTabs: Story = {
  render: SectionHeaderButtonsTabs,
}

export const SearchTabs: Story = {
  render: SectionHeaderSearchTabs,
}

export const ButtonGroupTabs: Story = {
  render: SectionHeaderButtonGroupTabs,
}

export const Label: Story = {
  render: SectionHeaderLabel,
}

const looks = StyleSheet.create({
  buttonsStory: {
    alignSelf: 'stretch',
    gap: design.captionGap,
    width: '100%',
  },
  confirmation: {
    color: design.foreground,
    fontSize: design.labelSize,
  },
})
