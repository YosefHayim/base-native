import type { Meta, StoryObj } from '@storybook/react-native'
import { expect, screen, waitFor, within } from 'storybook/test'

import ButtonRoute from '@/app/(docs)/components/button'
import ButtonGroupRoute from '@/app/(docs)/components/button-group'

import en from '@/en.json'
import { WebsiteWindow } from '@/stories/steps/website-window'

const LONGEST_GLIDE = { timeout: 3000 }

const meta = {
  title: 'Component page',
  component: WebsiteWindow,
  args: {
    height: 700,
    pages: { button: ButtonRoute, 'button-group': ButtonGroupRoute },
  },
  beforeEach: forgetLastSection,
} satisfies Meta<typeof WebsiteWindow>

export default meta

type Story = StoryObj<typeof meta>
type PlayStep = Parameters<NonNullable<Story['play']>>[0]

// The stories share one window, and a page opens at the section in its address.
function forgetLastSection() {
  const addressWithoutSection = window.location.pathname

  window.history.replaceState(null, '', addressWithoutSection)
}

function startsWith(firstWords: string) {
  return function hasFirstWords(name: string) {
    return name.startsWith(firstWords)
  }
}

function findList() {
  const list = document.getElementById('docs-list')

  if (list == null) {
    throw new Error('The list of components is missing.')
  }

  return within(list)
}

async function goToSectionsByKey({ canvas, userEvent }: PlayStep) {
  await canvas.findByRole('heading', { level: 1, name: 'Button' })

  const page = canvas.getByRole('main')
  const sections = canvas.getByRole('navigation', { name: en.onThisPage })
  const apiLink = within(sections).getByRole('link', { name: en.sectionApi })
  const apiTitle = canvas.getByRole('heading', { name: en.referenceApi })

  await userEvent.keyboard('4')
  await expect(apiLink).toHaveAttribute('aria-current', 'true')

  await waitFor(function arriveAtApi() {
    const pageTop = page.getBoundingClientRect().top
    const titleTop = apiTitle.getBoundingClientRect().top

    expect(titleTop - pageTop).toBeGreaterThan(0)
    expect(titleTop - pageTop).toBeLessThan(140)
  }, LONGEST_GLIDE)

  await userEvent.keyboard('1')
  await waitFor(function arriveAtTheTop() {
    expect(page.scrollTop).toBe(0)
  }, LONGEST_GLIDE)
}

export const NumberKeysLeadToSections: Story = { play: goToSectionsByKey }

async function typeANumber({ canvas, userEvent }: PlayStep) {
  await canvas.findByRole('heading', { level: 1, name: 'Button' })

  // In a narrow window the list is a drawer.
  const menuButton = canvas.queryByRole('button', { name: en.openMenu })

  if (menuButton != null) {
    await userEvent.click(menuButton)
  }

  const filterField = findList().getByLabelText(en.listFilter)

  await waitFor(function openTheList() {
    expect(filterField).toBeVisible()
  })
  await userEvent.type(filterField, '4')
  await expect(filterField).toHaveFocus()

  await expect(
    await findList().findByText(en.listNothingFound, {}, LONGEST_GLIDE),
  ).toBeInTheDocument()
  await expect(canvas.getByRole('main').scrollTop).toBe(0)
}

export const NumberInTheFilterIsOnlyWriting: Story = { play: typeANumber }

async function keepGroupsOpen({ canvas, userEvent }: PlayStep) {
  await canvas.findByRole('heading', { level: 1, name: 'Button' })

  const motionGroup = findList().getByRole('button', {
    name: startsWith('Motion'),
  })

  if (motionGroup.getAttribute('aria-expanded') == 'false') {
    await userEvent.click(motionGroup)
  }

  await userEvent.click(findList().getByRole('link', { name: 'Button group' }))
  await canvas.findByRole('heading', { level: 1, name: 'Button group' })

  await expect(
    findList().getByRole('button', { name: startsWith('Motion') }),
  ).toHaveAttribute('aria-expanded', 'true')
  await expect(
    findList().getByRole('link', { name: 'Button group' }),
  ).toHaveAttribute('aria-current', 'page')
}

export const ListRemembersOpenGroups: Story = { play: keepGroupsOpen }

async function trySettingFromTheApi({ canvas, userEvent }: PlayStep) {
  await canvas.findByRole('heading', { level: 1, name: 'Button' })

  const [firstTry] = canvas.getAllByRole('button', {
    name: startsWith(en.apiTry),
  })

  if (firstTry == null) {
    throw new Error('No setting of the button can be tried.')
  }

  await userEvent.click(firstTry)

  await expect(
    await canvas.findByRole('complementary', { name: en.playgroundSettings }),
  ).toBeInTheDocument()
}

export const SettingIsTriedOnTheStage: Story = { play: trySettingFromTheApi }

async function readWaysToUseThePage({ canvas, userEvent }: PlayStep) {
  await canvas.findByRole('heading', { level: 1, name: 'Button' })
  await userEvent.click(canvas.getByRole('button', { name: en.copyPageMore }))

  const claudeLink = await screen.findByRole('link', {
    name: startsWith('Claude'),
  })
  const plainText = screen.getByRole('link', {
    name: startsWith(en.viewPlainText),
  })

  await expect(claudeLink.getAttribute('href')).toContain(
    'https://claude.ai/new?q=',
  )
  await expect(plainText.getAttribute('href')).toContain(
    '/components/button.md',
  )
}

export const PageGoesToAnAgent: Story = { play: readWaysToUseThePage }

async function filterWithTheKeyboard({ canvas, userEvent }: PlayStep) {
  await canvas.findByRole('heading', { level: 1, name: 'Button' })

  const menuButton = canvas.queryByRole('button', { name: en.openMenu })

  if (menuButton != null) {
    await userEvent.click(menuButton)
  }

  const filterField = findList().getByLabelText(en.listFilter)
  const farLink = findList().getByText('Accordion')

  await waitFor(function openTheList() {
    expect(filterField).toBeVisible()
  })

  await userEvent.type(filterField, 'button')
  await expect(filterField).toHaveValue('button')
  await expect(farLink).toBeInTheDocument()

  await userEvent.keyboard('{Enter}')
  await expect(farLink).not.toBeInTheDocument()

  await userEvent.keyboard('{ArrowDown}{ArrowDown}')
  await expect(
    findList().getByRole('link', { name: 'Button group' }),
  ).toHaveFocus()

  await userEvent.keyboard('{ArrowUp}{ArrowUp}')
  await expect(filterField).toHaveFocus()

  await userEvent.clear(filterField)
  await expect(findList().getByText('Accordion')).toBeInTheDocument()
}

export const FilterWaitsForTheLastLetter: Story = {
  play: filterWithTheKeyboard,
}
