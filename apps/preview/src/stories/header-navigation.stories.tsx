import type { Meta, StoryObj } from '@storybook/react-native'
import { expect, screen, waitFor } from 'storybook/test'
import { HeaderNavigation } from 'touchmade/header-navigation'

import copy from '@/copy/header-navigation.json'

const harborLinks = [
  {
    name: copy.desk,
    sublinks: [copy.inbox, copy.drafts, copy.sent],
  },
  {
    name: copy.calendar,
    sublinks: [copy.today, copy.week, copy.month],
  },
  {
    name: copy.tasks,
    sublinks: [copy.openTasks, copy.doneTasks, copy.laterTasks],
  },
  {
    name: copy.notes,
    sublinks: [copy.allNotes, copy.pinnedNotes, copy.archivedNotes],
  },
]

const harborHeader = {
  closeMenuLabel: copy.closeMenu,
  currentCaption: copy.currentCaption,
  links: harborLinks,
  menuLabel: copy.menu,
  primaryAction: copy.newNote,
  productName: copy.productName,
  secondaryAction: copy.invite,
}

function SimpleHeader() {
  return <HeaderNavigation {...harborHeader} layout="simple" />
}

function DualTierHeader() {
  return <HeaderNavigation {...harborHeader} layout="dualTier" />
}

const meta = {
  title: 'Header navigation',
  component: SimpleHeader,
} satisfies Meta<typeof SimpleHeader>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function pressTheSecondLink({ canvas, userEvent }: PlayStep) {
  const currentSection = canvas.getByLabelText(
    `${copy.currentCaption}, ${copy.desk}`,
  )

  await expect(currentSection).toHaveTextContent(copy.desk)

  const calendarLink = canvas.getByRole('link', { name: copy.calendar })

  await userEvent.click(calendarLink)

  await expect(currentSection).toHaveTextContent(copy.calendar)

  const menuButton = canvas.getByRole('button', { name: copy.menu })

  await userEvent.click(menuButton)

  await waitFor(async function showTheThirdLink() {
    const tasksLink = screen.getByRole('menuitem', { name: copy.tasks })

    await expect(tasksLink).toBeVisible()
  })
}

export const Simple: Story = {
  play: pressTheSecondLink,
}

export const DualTier: Story = {
  render: DualTierHeader,
}
