import type { Meta, StoryObj } from '@storybook/react-native'
import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { expect, waitFor } from 'storybook/test'
import { design } from 'touchmade/design'
import { DirectionProvider } from 'touchmade/direction'
import {
  Pagination,
  PaginationAdvanced,
  PaginationButtonGroup,
  PaginationContent,
  PaginationDots,
  PaginationEllipsis,
  PaginationItem,
  PaginationLine,
  PaginationLink,
  PaginationMinimal,
  PaginationNext,
  PaginationNumbered,
  PaginationPrevious,
} from 'touchmade/pagination'

import copy from '@/copy/pagination.json'

interface PageLinkPart {
  label: string
  isActive: boolean
}

interface AlignedProps {
  align: 'start' | 'center' | 'end'
}

const composedPageLinks: readonly PageLinkPart[] = [
  { label: copy.pageOne, isActive: true },
  { label: copy.pageTwo, isActive: false },
]

const numberedPageLabels: readonly string[] = [
  copy.pageOne,
  copy.pageTwo,
  copy.pageThree,
  copy.pageTen,
]

const groupPageLabels: readonly string[] = [
  copy.pageOne,
  copy.pageTwo,
  copy.pageThree,
  copy.pageFour,
]

const dotPages = [
  { caption: copy.firstPageCaption, label: copy.pageOne },
  { caption: copy.secondPageCaption, label: copy.pageTwo },
  { caption: copy.thirdPageCaption, label: copy.pageThree },
  { caption: copy.fourthPageCaption, label: copy.pageFour },
]

function showComposedPageLink(page: PageLinkPart) {
  return (
    <PaginationItem key={page.label}>
      <PaginationLink active={page.isActive}>{page.label}</PaginationLink>
    </PaginationItem>
  )
}

function PaginationComposed() {
  return (
    <Pagination>
      <PaginationContent>
        <PaginationItem>
          <PaginationPrevious>{copy.previous}</PaginationPrevious>
        </PaginationItem>

        {composedPageLinks.map(showComposedPageLink)}

        <PaginationItem>
          <PaginationEllipsis />
        </PaginationItem>

        <PaginationItem>
          <PaginationNext>{copy.next}</PaginationNext>
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  )
}

const meta = {
  title: 'Pagination',
  component: PaginationComposed,
  parameters: {
    viewport: {
      options: {
        phone: { name: 'Phone', styles: { width: '390px', height: '844px' } },
      },
    },
  },
} satisfies Meta<typeof PaginationComposed>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

function TurnedPages() {
  const [currentPage, setCurrentPage] = useState(copy.pageOne)

  function showFirstPage() {
    setCurrentPage(copy.pageOne)
  }

  function showSecondPage() {
    setCurrentPage(copy.pageTwo)
  }

  const isFirstPage = currentPage == copy.pageOne
  const isSecondPage = currentPage == copy.pageTwo

  return (
    <Pagination>
      <PaginationContent>
        <PaginationItem>
          <PaginationLink active={isFirstPage} onPress={showFirstPage}>
            {copy.pageOne}
          </PaginationLink>
        </PaginationItem>

        <PaginationItem>
          <PaginationLink active={isSecondPage} onPress={showSecondPage}>
            {copy.pageTwo}
          </PaginationLink>
        </PaginationItem>

        <PaginationItem>
          <PaginationNext onPress={showSecondPage}>{copy.next}</PaginationNext>
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  )
}

function showTurnedPages() {
  return <TurnedPages />
}

async function turnToTheNextPage({ canvas, userEvent }: PlayStep) {
  const secondPage = canvas.getByRole('link', { name: copy.pageTwo })
  const nextPage = canvas.getByRole('link', { name: 'Go to next page' })

  await userEvent.click(nextPage)

  await expect(secondPage).toHaveAttribute('aria-current', 'page')
}

function PagesReadToTheSixth() {
  return (
    <PaginationNumbered
      currentLabel="6"
      framed={false}
      nextLabel={copy.next}
      pageLabels={['1', '2', '3', '10']}
      previousLabel={copy.previous}
      showBreak={true}
      onPageChange={function stayHere() {}}
    />
  )
}

// The line under the pages is ink as far as the person has come.
async function inksThePagesBefore({ canvas }: PlayStep) {
  function readLineColor(page: HTMLElement) {
    const line = page.lastElementChild ?? page

    return window.getComputedStyle(line).backgroundColor
  }

  const [fourth, fifth, sixth, last] = ['4', '5', '6', copy.pageTen].map(
    function findPage(name) {
      return readLineColor(canvas.getByRole('link', { name }))
    },
  )

  await expect(fourth).toBe(sixth)
  await expect(fifth).toBe(sixth)
  await expect(last).not.toBe(sixth)
}

interface NumberedStoryProps {
  isFramed: boolean
}

function NumberedStory({ isFramed }: NumberedStoryProps) {
  const [currentPage, setCurrentPage] = useState(copy.pageOne)

  function handlePagePress(pageLabel: string) {
    setCurrentPage(pageLabel)
  }

  return (
    <PaginationNumbered
      currentLabel={currentPage}
      framed={isFramed}
      nextLabel={copy.next}
      onPageChange={handlePagePress}
      pageLabels={numberedPageLabels}
      previousLabel={copy.previous}
      showBreak={true}
      style={styles.frame}
    />
  )
}

function PageDefaultStory() {
  return <NumberedStory isFramed={false} />
}

function PageMinimalCenterStory() {
  return (
    <PaginationMinimal
      align="center"
      caption={copy.minimalCaption}
      framed={false}
      nextLabel={copy.next}
      previousLabel={copy.previous}
      style={styles.frame}
    />
  )
}

function CardDefaultStory() {
  return <NumberedStory isFramed={true} />
}

function CardMinimal({ align }: AlignedProps) {
  return (
    <PaginationMinimal
      align={align}
      caption={copy.minimalCaption}
      framed={true}
      nextLabel={copy.next}
      previousLabel={copy.previous}
      style={styles.frame}
    />
  )
}

function showCardMinimalRight() {
  return <CardMinimal align="end" />
}

function showCardMinimalCenter() {
  return <CardMinimal align="center" />
}

function showCardMinimalLeft() {
  return <CardMinimal align="start" />
}

function ButtonGroupStory({ align }: AlignedProps) {
  return (
    <PaginationButtonGroup
      align={align}
      currentLabel={copy.pageOne}
      nextLabel={copy.next}
      pageLabels={groupPageLabels}
      previousLabel={copy.previous}
      style={styles.frame}
    />
  )
}

function showButtonGroupRight() {
  return <ButtonGroupStory align="end" />
}

function showButtonGroupCenter() {
  return <ButtonGroupStory align="center" />
}

function showButtonGroupLeft() {
  return <ButtonGroupStory align="start" />
}

function CardAdvancedStory() {
  return (
    <PaginationAdvanced
      caption={copy.pageSizeCaption}
      currentLabel={copy.pageOne}
      centered={false}
      nextLabel={copy.next}
      pageLabels={numberedPageLabels}
      previousLabel={copy.previous}
      showBreak={true}
      style={styles.frame}
    />
  )
}

function CardAdvancedCenterStory() {
  return (
    <PaginationAdvanced
      caption={copy.pageSizeCaption}
      currentLabel={copy.pageOne}
      centered={true}
      nextLabel={copy.next}
      pageLabels={numberedPageLabels}
      previousLabel={copy.previous}
      showBreak={true}
      style={styles.frame}
    />
  )
}

function DotsPages() {
  const [currentPage, setCurrentPage] = useState(copy.pageOne)

  function pickPage(pageLabel: string) {
    setCurrentPage(pageLabel)
  }

  return (
    <PaginationDots
      currentLabel={currentPage}
      onPageChange={pickPage}
      pages={dotPages}
      style={styles.frame}
    />
  )
}

function showDotsPages() {
  return <DotsPages />
}

function LinePages() {
  const [currentPage, setCurrentPage] = useState(copy.pageTwo)

  function pickPage(pageLabel: string) {
    setCurrentPage(pageLabel)
  }

  return (
    <PaginationLine
      currentLabel={currentPage}
      onPageChange={pickPage}
      pageLabels={groupPageLabels}
      style={styles.frame}
    />
  )
}

function showLinePages() {
  return <LinePages />
}

async function pressTheThirdDot({ canvas, userEvent }: PlayStep) {
  const missingCaption = canvas.queryByText(copy.thirdPageCaption)

  await expect(missingCaption).toBeNull()

  const thirdDot = canvas.getByRole('button', { name: copy.pageThree })

  await userEvent.click(thirdDot)

  async function showTheThirdPage() {
    const currentCaption = canvas.getByText(copy.thirdPageCaption)

    await expect(currentCaption).toBeVisible()
  }

  await waitFor(showTheThirdPage)
}

async function nextOpensTheHiddenPage({ canvas, userEvent }: PlayStep) {
  const nextPage = canvas.getByRole('link', { name: 'Go to next page' })

  await userEvent.click(nextPage)
  await userEvent.click(nextPage)
  await userEvent.click(nextPage)

  const fourthPage = canvas.getByRole('link', { name: copy.pageFour })

  await expect(fourthPage).toHaveAttribute('aria-selected', 'true')
}

interface PhonePagesProps {
  currentLabel: string
  previousLabel: string
  nextLabel: string
}

function PhonePages({
  currentLabel,
  previousLabel,
  nextLabel,
}: PhonePagesProps) {
  const [currentPage, setCurrentPage] = useState(currentLabel)

  return (
    <PaginationNumbered
      currentLabel={currentPage}
      framed={true}
      nextLabel={nextLabel}
      onPageChange={setCurrentPage}
      pageLabels={numberedPageLabels}
      previousLabel={previousLabel}
      showBreak={true}
    />
  )
}

function PagesOnAPhone() {
  return (
    <View style={styles.phonePages} testID="phone">
      <PhonePages
        currentLabel={copy.pageOne}
        nextLabel={copy.next}
        previousLabel={copy.previous}
      />
      <PhonePages
        currentLabel="5"
        nextLabel={copy.next}
        previousLabel={copy.previous}
      />
      <PhonePages
        currentLabel={copy.pageTen}
        nextLabel={copy.next}
        previousLabel={copy.previous}
      />
      <PhonePages
        currentLabel={copy.pageTwo}
        nextLabel="Vers la page suivante"
        previousLabel="Vers la page précédente"
      />
    </View>
  )
}

function PagesOnAPhoneRightToLeft() {
  return (
    <DirectionProvider direction="rtl" entrance="none">
      <PagesOnAPhone />
    </DirectionProvider>
  )
}

async function everyPageButtonFits({ canvas }: PlayStep) {
  const phone = canvas.getByTestId('phone').getBoundingClientRect()
  const usedLines = new Set<number>()

  for (const pageButton of canvas.getAllByRole('link')) {
    const { left, right, top } = pageButton.getBoundingClientRect()

    await expect(left).toBeGreaterThanOrEqual(phone.left)
    await expect(right).toBeLessThanOrEqual(phone.right)

    usedLines.add(top)
  }

  // Each of the four paginations stands in one line of its own.
  await expect(usedLines.size).toBe(4)

  // Without its words, the arrow still says where it leads.
  const nextButtons = canvas.getAllByRole('link', { name: 'Go to next page' })

  await expect(nextButtons).toHaveLength(4)
}

export const FitsAPhone: Story = {
  globals: { viewport: { value: 'phone' } },
  render: PagesOnAPhone,
  play: everyPageButtonFits,
}

export const FitsAPhoneRightToLeft: Story = {
  globals: { viewport: { value: 'phone' } },
  render: PagesOnAPhoneRightToLeft,
  play: everyPageButtonFits,
}

export const Composed: Story = {}

export const Turned: Story = {
  render: showTurnedPages,
  play: turnToTheNextPage,
}

const longPageLabels = ['1', '10438', '10439']

function PagesWithLongNumbers() {
  return (
    <View style={styles.middle} testID="place">
      <PaginationNumbered
        currentLabel="10438"
        framed={false}
        nextLabel={copy.next}
        pageLabels={longPageLabels}
        previousLabel={copy.previous}
        showBreak={false}
        onPageChange={function stayHere() {}}
      />
      <PaginationButtonGroup
        align="center"
        currentLabel="10438"
        nextLabel={copy.next}
        pageLabels={longPageLabels}
        previousLabel={copy.previous}
      />
    </View>
  )
}

async function showsEveryDigit({ canvas }: PlayStep) {
  const place = canvas.getByTestId('place')
  const pageRow = place.firstElementChild

  // In a place that puts everything in its middle, the row is still full width.
  await expect(pageRow?.getBoundingClientRect().width).toBe(
    place.getBoundingClientRect().width,
  )

  for (const label of longPageLabels) {
    for (const words of canvas.getAllByText(label)) {
      await expect(words.scrollWidth).toBeLessThanOrEqual(words.clientWidth)
    }
  }
}

function PagesAtTheStart() {
  return (
    <View testID="place">
      <Pagination entrance="none" style={styles.fromTheStart}>
        <PaginationContent>
          <PaginationItem>
            <PaginationLink active>{copy.pageOne}</PaginationLink>
          </PaginationItem>
        </PaginationContent>
      </Pagination>
    </View>
  )
}

async function startsWhereThePageStarts({ canvas }: PlayStep) {
  const firstPage = canvas.getByRole('link', { name: copy.pageOne })
  const place = canvas.getByTestId('place')

  await expect(firstPage.getBoundingClientRect().left).toBe(
    place.getBoundingClientRect().left,
  )
}

export const LongPageNumbersShowEveryDigit: Story = {
  render: PagesWithLongNumbers,
  play: showsEveryDigit,
}

export const TheAppPutsThePagesAtTheStart: Story = {
  render: PagesAtTheStart,
  play: startsWhereThePageStarts,
}

export const InkRunsToTheCurrentPage: Story = {
  render: PagesReadToTheSixth,
  play: inksThePagesBefore,
}

export const PageDefault: Story = {
  render: PageDefaultStory,
  play: nextOpensTheHiddenPage,
}

export const PageMinimalCenter: Story = {
  render: PageMinimalCenterStory,
}

export const CardDefault: Story = {
  render: CardDefaultStory,
}

export const CardMinimalRight: Story = {
  render: showCardMinimalRight,
}

export const CardMinimalCenter: Story = {
  render: showCardMinimalCenter,
}

export const CardMinimalLeft: Story = {
  render: showCardMinimalLeft,
}

export const ButtonGroupRight: Story = {
  render: showButtonGroupRight,
}

export const ButtonGroupCenter: Story = {
  render: showButtonGroupCenter,
}

export const ButtonGroupLeft: Story = {
  render: showButtonGroupLeft,
}

export const CardAdvanced: Story = {
  render: CardAdvancedStory,
}

export const CardAdvancedCenter: Story = {
  render: CardAdvancedCenterStory,
}

export const Dots: Story = {
  render: showDotsPages,
  play: pressTheThirdDot,
}

export const Line: Story = {
  render: showLinePages,
}

const styles = StyleSheet.create({
  frame: {
    width: design.dialogMaxWidth,
  },
  phonePages: {
    gap: 16,
  },
  middle: {
    width: 700,
    alignItems: 'center',
    gap: 16,
  },
  fromTheStart: {
    justifyContent: 'flex-start',
  },
})
