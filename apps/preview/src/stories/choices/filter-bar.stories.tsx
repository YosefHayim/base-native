import type { Meta, StoryObj } from '@storybook/react-native'
import { expect, screen, waitFor } from 'storybook/test'

import copy from '@/copy/filter-bar.json'
import {
  ClausesExample,
  FilterBarExamples,
  HomesExample,
} from '@/examples/choices/filter-bar-examples'
import { FilterBarShowcase } from '@/examples/choices/filter-bar-showcase'

const meta = {
  title: 'Filter bar',
  component: FilterBarExamples,
} satisfies Meta<typeof FilterBarExamples>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function changeAWordOfTheSentence({ canvas, userEvent }: PlayStep) {
  await expect(canvas.getByText('Train to Berlin')).toBeVisible()

  await userEvent.click(canvas.getByRole('button', { name: 'Month: March' }))
  await userEvent.click(
    await screen.findByRole('menuitemcheckbox', { name: 'April' }),
  )

  await expect(
    await canvas.findByRole('button', { name: 'Month: April' }),
  ).toBeVisible()
  await expect(await canvas.findByText('Airport taxi')).toBeVisible()
  await expect(canvas.queryByText('Team lunch')).toBeNull()

  await waitFor(function checkTheOldListIsGone() {
    expect(canvas.queryByText('Train to Berlin')).toBeNull()
  })
}

async function chooseTwoOfOneFilter({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: 'Type: travel' }))
  await userEvent.click(
    await screen.findByRole('menuitemcheckbox', { name: 'tools' }),
  )

  await waitFor(function checkTheSentence() {
    expect(canvas.getByText('travel or tools')).toBeVisible()
  })
  await expect(await canvas.findByText('Design software')).toBeVisible()
}

async function addAndClearPhrases({ canvas, userEvent }: PlayStep) {
  await expect(canvas.getByText('6 homes')).toBeVisible()

  await userEvent.click(canvas.getByRole('button', { name: 'Add a filter' }))
  await userEvent.click(
    await screen.findByRole('menuitem', { name: '3 rooms' }),
  )
  await expect(await canvas.findByText('3 homes')).toBeVisible()

  await userEvent.click(canvas.getByRole('button', { name: 'Add a filter' }))
  await userEvent.click(await screen.findByRole('menuitem', { name: 'Jaffa' }))
  await expect(await canvas.findByText('1 home')).toBeVisible()

  await userEvent.click(canvas.getByRole('button', { name: 'Clear' }))
  await expect(await canvas.findByText('6 homes')).toBeVisible()
  await expect(canvas.queryByText('3 rooms')).toBeNull()
}

async function removeOnePhrase({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: 'Type: travel' }))
  await userEvent.click(await screen.findByRole('menuitem', { name: 'Remove' }))

  await waitFor(function checkOnlyTheMonthIsLeft() {
    expect(canvas.queryByText('that are')).toBeNull()
  })
  await expect(await canvas.findByText('Design software')).toBeVisible()

  await userEvent.click(canvas.getByRole('button', { name: 'Month: March' }))
  await screen.findByRole('menuitemcheckbox', { name: 'April' })
  await expect(screen.queryByRole('menuitem', { name: 'Remove' })).toBeNull()
}

async function removeBothClauses({ canvas, userEvent }: PlayStep) {
  for (const clause of copy.aloneClauses) {
    const removeLabel = `${copy.aloneRemove}: ${clause.field}`

    await userEvent.click(canvas.getByRole('button', { name: removeLabel }))
  }

  await expect(
    canvas.getByRole('button', { name: copy.aloneAgain }),
  ).toBeVisible()
}

export const EveryExample: Story = {}

export const AWordChangesTheList: Story = {
  render: FilterBarShowcase,
  play: changeAWordOfTheSentence,
}

export const TwoChoicesInOnePhrase: Story = {
  render: FilterBarShowcase,
  play: chooseTwoOfOneFilter,
}

export const OnlyOptionalPhrasesCanGo: Story = {
  render: FilterBarShowcase,
  play: removeOnePhrase,
}

export const PhrasesAreAddedAndCleared: Story = {
  render: HomesExample,
  play: addAndClearPhrases,
}

export const ClausesByThemselves: Story = {
  render: ClausesExample,
  play: removeBothClauses,
}
