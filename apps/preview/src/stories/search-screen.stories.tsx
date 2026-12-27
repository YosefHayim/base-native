import type { Meta, StoryObj } from '@storybook/react-native'
import { expect, fn, waitFor } from 'storybook/test'
import {
  type SearchAnswer,
  type SearchRequest,
  SearchScreen,
} from 'touchmade/search-screen'

import copy from '@/copy/search-screen.json'
import { searchStudio } from '@/pages/search-screen-studio'

const meta = {
  title: 'Search screen',
  component: SearchScreen,
  args: {
    defaultRecent: copy.recent,
    filters: copy.filters,
    ideas: copy.ideas,
    onOpen: fn(),
    onRecentChange: fn(),
    onSearch: searchStudio,
  },
} satisfies Meta<typeof SearchScreen>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

const TALL_MUG = 'Tall mug, Speckled white, 380 ml, €34'

function answerWith(title: string): SearchAnswer {
  return {
    groups: [
      { id: 'pieces', title: 'Pieces', results: [{ id: title, title }] },
    ],
  }
}

// The answer to "mu" is on its way for longer than the one to "mug".
async function answerShortWordsLate({
  text,
}: SearchRequest): Promise<SearchAnswer> {
  let milliseconds = 700

  if (text == 'mug') {
    milliseconds = 50
  }

  await new Promise(function wait(finish) {
    setTimeout(finish, milliseconds)
  })

  return answerWith(`Answer to ${text}`)
}

async function openAPiece({ canvas, userEvent, args }: PlayStep) {
  await userEvent.type(canvas.getByRole('searchbox'), copy.searchFound)
  await userEvent.click(await canvas.findByRole('button', { name: TALL_MUG }))
  await expect(args.onOpen).toHaveBeenCalledExactlyOnceWith(
    'tall-mug',
    'pieces',
  )
  await expect(args.onRecentChange).toHaveBeenLastCalledWith([
    copy.searchFound,
    ...copy.recent,
  ])
}

async function typeFasterThanTheAnswers({ canvas, userEvent }: PlayStep) {
  const searchField = canvas.getByRole('searchbox')

  await userEvent.type(searchField, 'mu{Enter}')
  await new Promise(function letItLeave(finish) {
    setTimeout(finish, 100)
  })
  await userEvent.type(searchField, 'g{Enter}')
  await canvas.findByRole('button', { name: 'Answer to mug' })

  await new Promise(function waitForTheLateOne(finish) {
    setTimeout(finish, 900)
  })
  await expect(
    canvas.getByRole('button', { name: 'Answer to mug' }),
  ).toBeVisible()
  await expect(
    canvas.queryByRole('button', { name: 'Answer to mu' }),
  ).toBeNull()
}

async function findAWayOn({ canvas, userEvent }: PlayStep) {
  await canvas.findByText('Nothing for “blue mug”')
  await userEvent.click(
    await canvas.findByRole('button', {
      name: 'Without “Under €20”, 2 results',
    }),
  )
  await expect(
    await canvas.findByRole('button', {
      name: 'Ash blue mug, Back on 9 March, €28',
    }),
  ).toBeVisible()
  await expect(
    canvas.getByRole('button', { name: 'Under €20', pressed: false }),
  ).toBeVisible()
}

// The grey rows say nothing to a screen reader, so the words do.
async function sayItWhileTheWaysLoad({ canvas }: PlayStep) {
  await canvas.findByRole('status', { name: 'Nothing for “blue mug”' })
  await canvas.findByRole('heading', { name: 'Nothing for “blue mug”' })
  await expect(
    canvas.queryByRole('status', { name: 'Nothing for “blue mug”' }),
  ).toBeNull()
}

async function correctATypo({ canvas, userEvent }: PlayStep) {
  await userEvent.click(
    await canvas.findByRole('button', { name: '“glaze”, 5 results' }),
  )
  await expect(canvas.getByRole('searchbox')).toHaveValue('glaze')
  await canvas.findByRole('button', {
    name: 'Salt bowl, Blue glaze, 8 cm, €12',
  })
}

async function clearAndUndo({ canvas, userEvent, args }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: 'Clear' }))
  await expect(canvas.queryByRole('button', { name: 'glazing' })).toBeNull()
  await userEvent.click(canvas.getByRole('button', { name: 'Undo' }))
  await expect(canvas.getByRole('button', { name: 'glazing' })).toBeVisible()
  await expect(args.onRecentChange).toHaveBeenLastCalledWith(copy.recent)
}

const failsOnce = { hasFailed: false }

async function searchThatFailsOnce(
  request: SearchRequest,
): Promise<SearchAnswer> {
  if (failsOnce.hasFailed == false) {
    failsOnce.hasFailed = true

    throw new Error('Network request failed')
  }

  return searchStudio(request)
}

async function tryAgain({ canvas, userEvent }: PlayStep) {
  await canvas.findByText("The search didn't work")
  await expect(canvas.getByRole('searchbox')).toHaveValue(copy.searchFound)
  await userEvent.click(canvas.getByRole('button', { name: 'Try again' }))
  await canvas.findByRole('button', { name: TALL_MUG })
}

async function stayQuietOffline({ canvas, args }: PlayStep) {
  await expect(canvas.getByText("You're offline")).toBeVisible()
  await waitFor(function neverAsked() {
    expect(args.onSearch).not.toHaveBeenCalled()
  })
}

function searchFiveGlazes(): SearchAnswer {
  const names = ['Moss', 'Ash', 'Salt', 'Iron', 'Snow']

  return {
    groups: [
      {
        id: 'glazes',
        title: 'Glazes',
        results: names.map(function writeGlaze(name) {
          return { id: name, title: name }
        }),
      },
    ],
  }
}

async function spendThreeExtraSearches({ canvas, args }: PlayStep) {
  await canvas.findByRole('button', { name: '“glaze”, 5 results' })
  await expect(args.onSearch).toHaveBeenCalledTimes(4)
}

async function spendNoExtraSearch({ canvas, args }: PlayStep) {
  await canvas.findByText('Try another word, or a shorter one.')
  await expect(args.onSearch).toHaveBeenCalledTimes(1)
}

async function answerWithWaysOn(): Promise<SearchAnswer> {
  return {
    groups: [],
    waysOn: [
      {
        change: 'closest',
        question: { text: 'glaze', filterIds: [] },
        resultCount: 5,
      },
      {
        change: 'closest',
        question: { text: 'gaze', filterIds: [] },
        resultCount: 0,
      },
    ],
  }
}

async function takeTheWaysOfTheServer({ canvas, args }: PlayStep) {
  await canvas.findByRole('button', { name: '“glaze”, 5 results' })
  await expect(canvas.queryByText('“gaze”')).toBeNull()
  await expect(args.onSearch).toHaveBeenCalledTimes(1)
}

export const ThreeExtraSearches: Story = {
  args: {
    defaultSearch: 'galze big old',
    defaultFilterIds: ['in-stock'],
    onSearch: fn(async function findOnlyGlaze({ text }: SearchRequest) {
      if (text == 'glaze') {
        return searchFiveGlazes()
      }

      return { groups: [], closest: ['glaze'] }
    }),
  },
  play: spendThreeExtraSearches,
}

export const NoExtraSearches: Story = {
  args: {
    defaultSearch: copy.searchNothing,
    defaultFilterIds: ['under-20'],
    mostExtraSearches: 0,
    onSearch: fn(searchStudio),
  },
  play: spendNoExtraSearch,
}

export const WaysFromTheServer: Story = {
  args: {
    defaultSearch: copy.searchTypo,
    onSearch: fn(answerWithWaysOn),
  },
  play: takeTheWaysOfTheServer,
}

export const OpensAPiece: Story = {
  play: openAPiece,
}

export const LateAnswer: Story = {
  args: { onSearch: answerShortWordsLate },
  play: typeFasterThanTheAnswers,
}

export const NothingFound: Story = {
  args: {
    defaultSearch: copy.searchNothing,
    defaultFilterIds: ['under-20'],
  },
  play: findAWayOn,
}

export const LooksForWaysOn: Story = {
  args: {
    defaultSearch: copy.searchNothing,
    defaultFilterIds: ['under-20'],
  },
  play: sayItWhileTheWaysLoad,
}

export const TypedWrong: Story = {
  args: { defaultSearch: copy.searchTypo },
  play: correctATypo,
}

export const ClearsRecent: Story = {
  play: clearAndUndo,
}

export const FailsOnce: Story = {
  args: { defaultSearch: copy.searchFound, onSearch: searchThatFailsOnce },
  play: tryAgain,
}

export const Offline: Story = {
  args: {
    defaultSearch: copy.searchFound,
    offline: true,
    onSearch: fn(searchStudio),
  },
  play: stayQuietOffline,
}
