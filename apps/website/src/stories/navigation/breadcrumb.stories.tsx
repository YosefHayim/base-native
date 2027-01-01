import type { Meta, StoryObj } from '@storybook/react-native'
import { StyleSheet, View } from 'react-native'
import { expect, fn, screen, waitFor } from 'storybook/test'
import { Breadcrumb } from 'touchmade/breadcrumb'
import { DirectionProvider } from 'touchmade/direction'

import copy from '@/copy/breadcrumb.json'
import { BreadcrumbShowcase } from '@/examples/navigation/breadcrumb-showcase'

const [house, renovation, kitchen, quotes] = copy.folders
const PILE = 'earlier page'

const goTo = fn()

interface TrailInPlaceProps {
  width: number
}

function TrailInPlace({ width }: TrailInPlaceProps) {
  return (
    <View style={{ width }} testID="place">
      <Breadcrumb
        crumbs={[copy.homeFolder, ...copy.folders]}
        entrance="none"
        onCrumbPress={goTo}
      />
    </View>
  )
}

const meta = {
  title: 'Breadcrumb',
  component: TrailInPlace,
  args: { width: 260 },
} satisfies Meta<typeof TrailInPlace>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

function hasPile(name: string) {
  return name.includes(PILE)
}

async function openThePile({ canvas, userEvent }: PlayStep) {
  const pile = await canvas.findByRole('button', { name: '3 earlier pages' })

  await userEvent.click(pile)

  const allPages = await screen.findAllByRole('menuitemradio')

  await expect(allPages).toHaveLength(5)
  await expect(allPages.at(-1)).toHaveAttribute('aria-checked', 'true')

  await userEvent.click(
    screen.getByRole('menuitemradio', { name: startsWithHouse }),
  )

  await expect(goTo).toHaveBeenCalledWith(house?.id)
  await waitFor(function pileIsClosed() {
    expect(screen.queryByRole('menuitemradio')).toBeNull()
  })
}

async function readTheWholeTrail({ canvas, userEvent }: PlayStep) {
  await waitFor(function everythingFits() {
    expect(canvas.queryByRole('button', { name: hasPile })).toBeNull()
    expect(canvas.getAllByRole('link')).toHaveLength(4)
  })

  await userEvent.click(
    canvas.getByRole('link', { name: String(kitchen?.label) }),
  )

  await expect(goTo).toHaveBeenCalledWith(kitchen?.id)
}

async function keepsThisPage({ canvas }: PlayStep) {
  await canvas.findByRole('button', { name: '4 earlier pages' })

  const place = canvas.getByTestId('place').getBoundingClientRect()
  const trail = canvas.getByRole('navigation')

  await expect(trail).toHaveTextContent(`4${quotes?.label}`)
  await expect(trail.scrollWidth).toBeLessThanOrEqual(Math.ceil(place.width))
}

async function goBackAndForth({ canvas, userEvent }: PlayStep) {
  await userEvent.click(await canvas.findByRole('button', { name: hasPile }))
  await userEvent.click(
    await screen.findByRole('menuitemradio', { name: startsWithHouse }),
  )

  await userEvent.click(
    await canvas.findByRole('button', { name: startsWithRenovation }),
  )

  const trail = canvas.getByRole('navigation')

  await waitFor(function isInRenovation() {
    expect(trail).toHaveTextContent(String(renovation?.label))
  })
}

function startsWithHouse(name: string) {
  return name.startsWith(String(house?.label))
}

function startsWithRenovation(name: string) {
  return name.startsWith(String(renovation?.label))
}

function ArabicTrail() {
  return (
    <DirectionProvider direction="rtl">
      <View style={styles.arabicPlace}>
        <Breadcrumb
          crumbs={[
            { id: 'home', label: 'الرئيسية' },
            { id: 'house', label: 'المنزل' },
            { id: 'renovation', label: 'التجديد' },
            { id: 'kitchen', label: 'المطبخ' },
          ]}
          entrance="none"
        />
      </View>
    </DirectionProvider>
  )
}

async function startsAtTheRight({ canvas }: PlayStep) {
  const pile = await canvas.findByRole('button', { name: hasPile })
  const parent = canvas.getByRole('link')

  await expect(pile.getBoundingClientRect().left).toBeGreaterThan(
    parent.getBoundingClientRect().left,
  )
}

const styles = StyleSheet.create({
  arabicPlace: {
    width: 200,
  },
})

export const PileOpensTheWholeWay: Story = {
  play: openThePile,
}

export const NothingFoldsWithRoom: Story = {
  args: { width: 480 },
  play: readTheWholeTrail,
}

export const ThisPageIsNeverFolded: Story = {
  args: { width: 120 },
  play: keepsThisPage,
}

export const FoldersOfAHouse: Story = {
  render: BreadcrumbShowcase,
  play: goBackAndForth,
}

export const FromRightToLeft: Story = {
  render: ArabicTrail,
  play: startsAtTheRight,
}
