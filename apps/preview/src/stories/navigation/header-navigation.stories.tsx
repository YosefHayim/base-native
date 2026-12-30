import type { Meta, StoryObj } from '@storybook/react-native'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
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

function HeaderOfAnApp() {
  const [page, setPage] = useState('nothing yet')

  function openLink(linkName: string) {
    setPage(linkName)
  }

  function openSublink(sublinkName: string, linkName: string) {
    setPage(`${linkName}, ${sublinkName}`)
  }

  return (
    <View>
      <HeaderNavigation
        {...harborHeader}
        layout="dualTier"
        onSublinkChange={openSublink}
        onValueChange={openLink}
      />
      <Text>The app opens {page}</Text>
    </View>
  )
}

function HeaderAtAPlace() {
  return (
    <HeaderNavigation
      {...harborHeader}
      layout="dualTier"
      sublink={copy.doneTasks}
      value={copy.tasks}
    />
  )
}

function HeaderOutsideTheMenu() {
  return (
    <HeaderNavigation {...harborHeader} layout="dualTier" value="Settings" />
  )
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

async function openPages({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('link', { name: copy.calendar }))
  await expect(canvas.getByText(`The app opens ${copy.calendar}`)).toBeVisible()

  await userEvent.click(canvas.getByRole('link', { name: copy.week }))
  await expect(
    canvas.getByText(`The app opens ${copy.calendar}, ${copy.week}`),
  ).toBeVisible()

  await userEvent.click(canvas.getByRole('button', { name: copy.menu }))
  await userEvent.click(
    await screen.findByRole('menuitem', { name: copy.notes }),
  )
  await expect(canvas.getByText(`The app opens ${copy.notes}`)).toBeVisible()
}

async function staysWhereTheAppIs({ canvas, userEvent }: PlayStep) {
  const currentPage = canvas.getByLabelText(
    `${copy.currentCaption}, ${copy.tasks}`,
  )
  const doneTasks = canvas.getByRole('link', { name: copy.doneTasks })

  await expect(currentPage).toHaveTextContent(copy.tasks)
  await expect(doneTasks).toHaveAttribute('aria-selected', 'true')

  await userEvent.click(canvas.getByRole('link', { name: copy.openTasks }))
  await userEvent.click(canvas.getByRole('link', { name: copy.calendar }))
  await expect(currentPage).toHaveTextContent(copy.tasks)
  await expect(doneTasks).toHaveAttribute('aria-selected', 'true')
}

async function markNoLink({ canvas }: PlayStep) {
  const currentPage = canvas.getByLabelText(`${copy.currentCaption}, Settings`)

  await expect(currentPage).toHaveTextContent('Settings')

  for (const link of canvas.getAllByRole('link')) {
    await expect(link).toHaveAttribute('aria-selected', 'false')
  }
}

// Nothing lies between the current link and the row of its smaller links.
async function joinsTheLinkAndItsSmallerLinks({ canvas }: PlayStep) {
  const tasks = canvas.getByRole('link', { name: copy.tasks })
  const secondTier = canvas.getByRole('link', {
    name: copy.doneTasks,
  }).parentElement

  if (secondTier == null) {
    throw new Error('The second tier is missing.')
  }

  await expect(tasks.getBoundingClientRect().bottom).toBeCloseTo(
    secondTier.getBoundingClientRect().top,
    0,
  )
  await expect(getComputedStyle(tasks).backgroundColor).toBe(
    getComputedStyle(secondTier).backgroundColor,
  )
}

export const TheLinkAndItsSmallerLinksAreOneSheet: Story = {
  render: HeaderAtAPlace,
  play: joinsTheLinkAndItsSmallerLinks,
}

function HeaderInTheMiddle() {
  return (
    <View style={styles.middle} testID="place">
      <HeaderNavigation {...harborHeader} entrance="none" layout="simple" />
    </View>
  )
}

// A page that scrolls under the header must not shine through it.
async function coversThePageFromSideToSide({ canvas }: PlayStep) {
  const place = canvas.getByTestId('place')
  const header = place.firstElementChild?.firstElementChild

  if (header == null) {
    throw new Error('The header is missing.')
  }

  await expect(header.getBoundingClientRect().width).toBe(
    place.getBoundingClientRect().width,
  )
  await expect(getComputedStyle(header).backgroundColor).not.toBe(
    'rgba(0, 0, 0, 0)',
  )
}

async function saysTheCurrentPageAndGivesTheFocusBack({
  canvas,
  userEvent,
}: PlayStep) {
  const menuButton = canvas.getByRole('button', { name: copy.menu })

  await userEvent.click(menuButton)

  const deskRow = await screen.findByRole('menuitem', { name: copy.desk })
  const notesRow = screen.getByRole('menuitem', { name: copy.notes })

  await expect(deskRow).toHaveAttribute('aria-current', 'page')
  await expect(notesRow).not.toHaveAttribute('aria-current', 'page')

  await userEvent.keyboard('{Escape}')
  await waitFor(function expectFocusAfterEscape() {
    expect(menuButton).toHaveFocus()
  })

  await userEvent.click(menuButton)
  await userEvent.click(
    await screen.findByRole('menuitem', { name: copy.notes }),
  )
  await waitFor(function expectFocusAfterAPick() {
    expect(menuButton).toHaveFocus()
  })
}

export const CoversThePageBelowIt: Story = {
  render: HeaderInTheMiddle,
  play: coversThePageFromSideToSide,
}

export const TheMenuKnowsThePlace: Story = {
  play: saysTheCurrentPageAndGivesTheFocusBack,
}

export const PageOutsideTheMenu: Story = {
  render: HeaderOutsideTheMenu,
  play: markNoLink,
}

export const TheAppHearsEveryLink: Story = {
  render: HeaderOfAnApp,
  play: openPages,
}

export const TheAppDecidesThePlace: Story = {
  render: HeaderAtAPlace,
  play: staysWhereTheAppIs,
}

export const Simple: Story = {
  play: pressTheSecondLink,
}

export const DualTier: Story = {
  render: DualTierHeader,
}

const styles = StyleSheet.create({
  middle: {
    width: 700,
    alignItems: 'center',
  },
})
