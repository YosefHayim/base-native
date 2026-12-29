import type { Meta, StoryObj } from '@storybook/react-native'
import { expect, waitFor } from 'storybook/test'

import copy from '@/copy/parallax-header.json'
import { ParallaxHeaderExamples } from '@/examples/motion/parallax-header-examples'
import { ParallaxHeaderShowcase } from '@/examples/motion/parallax-header-showcase'

const meta = {
  title: 'Parallax header',
  component: ParallaxHeaderShowcase,
} satisfies Meta<typeof ParallaxHeaderShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

function findScroller(inside: HTMLElement): HTMLElement {
  let element = inside.parentElement

  while (element != null) {
    if (getComputedStyle(element).overflowY == 'auto') {
      return element
    }

    element = element.parentElement
  }

  throw new Error('The page has nothing that scrolls')
}

async function scrollUntilTheTitleIsInTheBar({ canvas }: PlayStep) {
  const title = canvas.getByRole('heading', { name: copy.showcaseTitle })
  const back = canvas.getByRole('button', { name: copy.back })
  const largeTitleTop = title.getBoundingClientRect().top
  const scroller = findScroller(canvas.getByText(copy.showcaseHint))

  await expect(largeTitleTop).toBeGreaterThan(
    back.getBoundingClientRect().bottom,
  )

  scroller.scrollTop = 260

  await waitFor(async function titleSitsBesideTheButton() {
    const titlePlace = title.getBoundingClientRect()
    const backPlace = back.getBoundingClientRect()
    const titleMiddle = titlePlace.top + titlePlace.height / 2
    const backMiddle = backPlace.top + backPlace.height / 2

    await expect(Math.abs(titleMiddle - backMiddle)).toBeLessThan(3)
    await expect(titlePlace.left).toBeGreaterThan(backPlace.right)
  })
}

async function scrollALongList({ canvas }: PlayStep) {
  const title = canvas.getByRole('heading', { name: copy.listHeader })
  const list = findScroller(canvas.getByText(`${copy.listWalk} 1`))
  const listTop = list.getBoundingClientRect().top

  await expect(title.getBoundingClientRect().top - listTop).toBeGreaterThan(90)

  list.scrollTop = 200

  await waitFor(async function titleIsInTheBar() {
    const distanceToTop = title.getBoundingClientRect().top - listTop

    await expect(distanceToTop).toBeGreaterThan(0)
    await expect(distanceToTop).toBeLessThan(30)
  })
}

async function saveFromTheBar({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: copy.save }))

  await expect(canvas.getByRole('button', { name: copy.saved })).toBeVisible()
}

export const TitleLandsInTheBar: Story = {
  play: scrollUntilTheTitleIsInTheBar,
}

export const YourOwnListDrivesTheHeader: Story = {
  render: ParallaxHeaderExamples,
  play: scrollALongList,
}

export const ButtonsStayWithinReach: Story = {
  play: saveFromTheBar,
}
