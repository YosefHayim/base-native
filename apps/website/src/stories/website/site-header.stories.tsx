import type { Meta, StoryObj } from '@storybook/react-native'
import { expect, screen, waitFor, within } from 'storybook/test'

import ButtonRoute from '@/app/(docs)/components/button'
import copy from '@/copy/site-header.json'
import { newsMessages, pickShownNews, readClosedIds } from '@/docs/news/news'

import en from '@/en.json'
import { WebsiteWindow } from '@/stories/steps/website-window'

const PANELS_ARE_LOADED = { timeout: 5000 }

const meta = {
  title: 'Site header',
  component: WebsiteWindow,
  args: { height: 700, pages: { button: ButtonRoute } },
  beforeEach: arriveForTheFirstTime,
} satisfies Meta<typeof WebsiteWindow>

export default meta

type Story = StoryObj<typeof meta>
type PlayStep = Parameters<NonNullable<Story['play']>>[0]
type Canvas = PlayStep['canvas']

function arriveForTheFirstTime() {
  localStorage.clear()
  document.documentElement.removeAttribute('data-news')
}

function findMenuButton(canvas: Canvas, menuLabel: string) {
  return canvas.getByRole('button', {
    name: copy.openMenu.replace('{name}', menuLabel),
  })
}

async function walkByKeyboard({ canvas, userEvent }: PlayStep) {
  await canvas.findByRole('heading', { level: 1, name: 'Button' })

  const topBar = within(canvas.getByRole('banner'))
  const word = topBar.getByRole('link', { name: en.topComponentsLink })
  const menuButton = findMenuButton(canvas, en.topComponentsLink)

  await expect(word).toHaveAttribute('href', '/components')
  await expect(menuButton).toHaveAttribute('aria-expanded', 'false')

  word.focus()
  await userEvent.keyboard('{ArrowRight}')
  await expect(menuButton).toHaveFocus()

  await userEvent.keyboard('{Enter}')
  await expect(menuButton).toHaveAttribute('aria-expanded', 'true')

  await userEvent.keyboard('{ArrowDown}')
  await waitFor(function isOnTheFirstGroup() {
    expect(document.activeElement).toHaveAttribute(
      'href',
      '/components#screens',
    )
  }, PANELS_ARE_LOADED)

  await userEvent.keyboard('{ArrowDown}')
  await expect(document.activeElement).toHaveAttribute(
    'href',
    '/components#actions',
  )

  await userEvent.keyboard('{Escape}')
  await expect(menuButton).toHaveAttribute('aria-expanded', 'false')
  await expect(menuButton).toHaveFocus()
}

export const MenusByKeyboard: Story = { play: walkByKeyboard }

async function openOneAtATime({ canvas, userEvent }: PlayStep) {
  await canvas.findByRole('heading', { level: 1, name: 'Button' })

  const componentsButton = findMenuButton(canvas, en.topComponentsLink)
  const designButton = findMenuButton(canvas, en.designLink)

  await userEvent.click(componentsButton)
  await expect(componentsButton).toHaveAttribute('aria-expanded', 'true')

  await userEvent.click(designButton)
  await expect(componentsButton).toHaveAttribute('aria-expanded', 'false')
  await expect(designButton).toHaveAttribute('aria-expanded', 'true')

  await userEvent.click(canvas.getByRole('main'))
  await expect(designButton).toHaveAttribute('aria-expanded', 'false')
}

export const OneMenuAtATime: Story = { play: openOneAtATime }

async function closeTheNews({ canvas, userEvent }: PlayStep) {
  const news = await canvas.findByRole('region', { name: copy.news })

  await expect(news).toBeVisible()

  await userEvent.click(canvas.getByRole('button', { name: copy.closeNews }))
  await expect(news).not.toBeVisible()

  const newsOfNextVisit = pickShownNews(
    newsMessages,
    new Date(),
    readClosedIds(),
  )

  await expect(newsOfNextVisit).toHaveLength(0)
}

export const NewsStaysClosed: Story = { play: closeTheNews }

async function searchAssistants({ canvas, userEvent }: PlayStep) {
  await canvas.findByRole('heading', { level: 1, name: 'Button' })
  await userEvent.click(canvas.getByRole('button', { name: en.copyPageMore }))

  const search = await screen.findByRole('searchbox', {
    name: copy.assistants.search,
  })
  const rows = within(screen.getByTestId('assistant-rows'))

  await expect(rows.getByText('Claude')).toBeInTheDocument()

  await userEvent.type(search, 'seek')
  await expect(rows.getAllByRole('link')).toHaveLength(1)
  await expect(rows.getByText('DeepSeek')).toBeInTheDocument()
  await expect(rows.getByRole('link')).toHaveAttribute('target', '_blank')

  await userEvent.clear(search)
  await userEvent.type(search, 'nobody')
  await expect(rows.getByRole('status')).toHaveTextContent('nobody')
}

export const AssistantsBySearch: Story = { play: searchAssistants }
