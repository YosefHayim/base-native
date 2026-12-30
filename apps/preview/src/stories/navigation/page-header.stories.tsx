import type { Meta, StoryObj } from '@storybook/react-native'
import { StyleSheet, View } from 'react-native'
import { expect, waitFor } from 'storybook/test'
import { design } from 'touchmade/design'
import { DirectionProvider } from 'touchmade/direction'
import { PageHeader } from 'touchmade/page-header'

import copy from '@/copy/page-header.json'
import { PageHeaderExamples } from '@/examples/navigation/page-header-examples'
import { PageHeaderShowcase } from '@/examples/navigation/page-header-showcase'

const meta = {
  title: 'Page header',
  component: PageHeaderShowcase,
} satisfies Meta<typeof PageHeaderShowcase>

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

const BAR_HEIGHT = 52

async function joinFromTheBar({ canvas, userEvent }: PlayStep) {
  const largeTitle = canvas.getByRole('heading', { name: copy.showcaseTitle })
  const scroller = findScroller(largeTitle)
  const top = scroller.getBoundingClientRect().top

  // Only the large button can be pressed while the page is at its top.
  await expect(canvas.getAllByRole('button', { name: copy.join })).toHaveLength(
    1,
  )

  scroller.scrollTop = 420

  const barButton = await waitFor(function findButtonInTheBar() {
    for (const button of canvas.getAllByRole('button', { name: copy.join })) {
      const place = button.getBoundingClientRect()

      if (place.top > top && place.bottom < top + BAR_HEIGHT) {
        return button
      }
    }

    throw new Error('The bar has no main action')
  })

  await userEvent.click(barButton)

  await expect(canvas.getByText(copy.showcaseJoinedLine)).toBeInTheDocument()
}

async function pictureLandsInTheBar({ canvas }: PlayStep) {
  const picture = canvas.getByRole('img', { name: copy.pictureLabel })
  const scroller = findScroller(
    canvas.getByRole('heading', { name: copy.showcaseTitle }),
  )
  const { top } = scroller.getBoundingClientRect()
  const largeHeight = picture.getBoundingClientRect().height

  await expect(largeHeight).toBeGreaterThan(150)

  scroller.scrollTop = 420

  await waitFor(function isSeated() {
    const seated = canvas
      .getByRole('img', { name: copy.pictureLabel })
      .getBoundingClientRect()

    expect(Math.round(seated.height)).toBe(28)
    expect(seated.top).toBeGreaterThan(top)
    expect(seated.bottom).toBeLessThan(top + BAR_HEIGHT)
  })

  scroller.scrollTop = 0

  await waitFor(function isLargeAgain() {
    const { height } = canvas
      .getByRole('img', { name: copy.pictureLabel })
      .getBoundingClientRect()

    expect(height).toBeCloseTo(largeHeight, 0)
  })
}

async function longListFillsTheBar({ canvas }: PlayStep) {
  const list = findScroller(await canvas.findByText(`${copy.listRow} 1`))

  list.scrollTop = 500

  await waitFor(function isSeated() {
    const { height, top } = canvas
      .getByRole('img', { name: copy.photosPictureLabel })
      .getBoundingClientRect()

    expect(Math.round(height)).toBe(28)
    expect(top).toBeLessThan(list.getBoundingClientRect().top + 30)
  })
}

function ArabicPage() {
  return (
    <DirectionProvider direction="rtl">
      <View style={styles.arabicPage}>
        <PageHeader
          crumbs={[
            { id: 'trips', label: 'الرحلات' },
            { id: 'walk', label: 'الوادي الأخضر' },
          ]}
          description="السبت 17 يوليو 2027"
          entrance="none"
          picture={
            <View
              accessibilityLabel="صورة"
              accessibilityRole="image"
              style={styles.arabicPicture}
            />
          }
          primaryLabel="انضم"
          title="الوادي الأخضر"
        >
          <View style={styles.longPage} />
        </PageHeader>
      </View>
    </DirectionProvider>
  )
}

async function seatsFromTheRight({ canvas }: PlayStep) {
  const scroller = findScroller(canvas.getByRole('heading'))

  scroller.scrollTop = 500

  await waitFor(function everythingHasItsSeat() {
    const wayBack = canvas.getAllByRole('link')[0]?.getBoundingClientRect()
    const picture = canvas.getByRole('img').getBoundingClientRect()
    const action = canvas.getAllByRole('button').at(-1)?.getBoundingClientRect()

    expect(Math.round(picture.height)).toBe(28)
    expect(picture.right).toBeLessThanOrEqual(Number(wayBack?.left) + 1)
    expect(action?.right).toBeLessThan(picture.left)
  })
}

const styles = StyleSheet.create({
  arabicPage: {
    width: 340,
    height: 480,
  },
  arabicPicture: {
    flex: 1,
    backgroundColor: design.primary,
  },
  longPage: {
    height: 900,
  },
})

export const MainActionStaysWithinReach: Story = {
  play: joinFromTheBar,
}

export const PictureLandsInTheBar: Story = {
  play: pictureLandsInTheBar,
}

export const YourOwnListFillsTheBar: Story = {
  render: PageHeaderExamples,
  play: longListFillsTheBar,
}

export const FromRightToLeft: Story = {
  render: ArabicPage,
  play: seatsFromTheRight,
}
