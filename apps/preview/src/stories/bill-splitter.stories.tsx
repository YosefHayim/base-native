import type { Meta, StoryObj } from '@storybook/react-native'
import { type BillShares, BillSplitter } from 'base-native/bill-splitter'
import { Button } from 'base-native/button'
import { DirectionProvider } from 'base-native/direction'
import { useState } from 'react'
import { Text, View } from 'react-native'
import { expect, fn } from 'storybook/test'

import copy from '@/copy/bill-splitter.json'
import { BillSplitterShowcase } from '@/pages/bill-splitter-showcase'

const meta = {
  title: 'Bill splitter',
  component: BillSplitterShowcase,
} satisfies Meta<typeof BillSplitterShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

const youAndInes = { name: 'Move money between: You, Inês' }
const inesAndTomas = { name: 'Move money between: Inês, Tomás' }
const noaAndBen = { name: 'Move money between: Noa, Ben' }

// The browser tells a control its width one frame after it is drawn.
function waitForWidth() {
  return new Promise(function waitTwoFrames(finish) {
    requestAnimationFrame(function waitForNextFrame() {
      requestAnimationFrame(finish)
    })
  })
}

async function dragRight(border: HTMLElement, { userEvent }: PlayStep) {
  await waitForWidth()

  const place = border.getBoundingClientRect()
  const middleX = place.left + place.width / 2
  const middleY = place.top + place.height / 2

  function readSpot(movedX: number) {
    const across = middleX + movedX

    return { clientX: across, pageX: across, clientY: middleY, pageY: middleY }
  }

  await userEvent.pointer([
    { keys: '[MouseLeft>]', target: border, coords: readSpot(0) },
    { target: border, coords: readSpot(10) },
    { target: border, coords: readSpot(1000) },
    { keys: '[/MouseLeft]', target: border, coords: readSpot(1000) },
  ])
}

async function givesAllToOneNeighbour(step: PlayStep) {
  const { canvas } = step
  const border = canvas.getByRole('slider', inesAndTomas)

  await dragRight(border, step)

  await expect(border).toHaveAttribute(
    'aria-valuetext',
    'Inês 93.00, Tomás 0.00',
  )
  await expect(canvas.getByRole('img', { name: 'You 52.40' })).toBeVisible()
  await expect(canvas.getByRole('img', { name: 'Jonas 41.00' })).toBeVisible()
}

// A browser sends a finger's moves to the element it first touched. If the grip
// were drawn anew when it is taken, the drag would end at once.
async function keepsTheGripUnderTheFinger(step: PlayStep) {
  const border = step.canvas.getByRole('slider', inesAndTomas)
  const grip = border.firstElementChild

  await dragRight(border, step)

  await expect(border.firstElementChild).toBe(grip)
}

async function splitsEvenlyAndAsks({ canvas, userEvent }: PlayStep) {
  const evenButton = canvas.getByRole('button', { name: 'Even' })

  await userEvent.click(evenButton)

  for (const diner of copy.showcaseDiners) {
    const evenShare = { name: `${diner.name} 46.60` }

    await expect(canvas.getByRole('img', evenShare)).toBeVisible()
  }

  await expect(evenButton).toHaveAttribute('aria-disabled', 'true')

  await userEvent.click(
    canvas.getByRole('button', { name: `${copy.showcaseAsk} 139.80` }),
  )
  await expect(canvas.getByText(copy.showcaseAsked)).toBeVisible()
}

async function movesWithTheKeyboard({ canvas, userEvent }: PlayStep) {
  const border = canvas.getByRole('slider', youAndInes)

  border.focus()
  await userEvent.keyboard('{ArrowRight}')
  await expect(border).toHaveAttribute(
    'aria-valuetext',
    'You 53.00, Inês 44.20',
  )

  await userEvent.keyboard('{Home}')
  await expect(border).toHaveAttribute('aria-valuetext', 'You 0.00, Inês 97.20')
}

function showRightToLeft() {
  return (
    <DirectionProvider direction="rtl" entrance="none">
      <BillSplitter people={copy.samplePeople} total={copy.sampleTotal} />
    </DirectionProvider>
  )
}

async function dragsRightToLeft(step: PlayStep) {
  const border = step.canvas.getByRole('slider', noaAndBen)

  await dragRight(border, step)

  await expect(border).toHaveAttribute('aria-valuetext', 'Noa 0.00, Ben 60.00')
}

function showFixed() {
  return (
    <BillSplitter
      disabled
      people={copy.samplePeople}
      total={copy.sampleTotal}
    />
  )
}

async function staysFixed(step: PlayStep) {
  const border = step.canvas.getByRole('slider', noaAndBen)

  await dragRight(border, step)

  await expect(border).toHaveAttribute('aria-valuetext', 'Noa 30.00, Ben 30.00')
}

const noa = { id: 'noa', name: 'Noa' }
const ben = { id: 'ben', name: 'Ben' }
const ida = { id: 'ida', name: 'Ida' }
const tellApp = fn()

interface PartyProps {
  holdsShares: boolean
}

// An app whose table changes while the bill is already split.
function Party({ holdsShares }: PartyProps) {
  const [people, setPeople] = useState([noa, ben])
  const [total, setTotal] = useState(6000)
  const [shares, setShares] = useState<BillShares>({ noa: 6000 })

  const heldShares = holdsShares && { value: shares }

  function rememberShares(nextShares: BillShares) {
    setShares(nextShares)
    tellApp(nextShares)
  }

  function turnAround() {
    setPeople(people.toReversed())
  }

  function letIdaIn() {
    setPeople([...people, ida])
  }

  function letNoaGo() {
    setPeople(people.filter(isNotNoa))
  }

  function addTip() {
    setTotal(total + 600)
  }

  return (
    <View>
      <BillSplitter
        onValueChange={rememberShares}
        people={people}
        total={total}
        {...heldShares}
      />
      <Button label="Turn around" onPress={turnAround} />
      <Button label="Ida comes" onPress={letIdaIn} />
      <Button label="Noa leaves" onPress={letNoaGo} />
      <Button label="Add a tip" onPress={addTip} />
    </View>
  )
}

function isNotNoa(person: { id: string }) {
  return person.id != 'noa'
}

function showParty() {
  return <Party holdsShares={false} />
}

function showPartyHeldByApp() {
  return <Party holdsShares />
}

async function readBorders({ canvas }: PlayStep) {
  const borders = canvas.getAllByRole('slider')

  return borders.map(function readShares(border) {
    return border.getAttribute('aria-valuetext')
  })
}

async function keepsAmountsWithTheirPeople(step: PlayStep) {
  const { canvas, userEvent } = step

  canvas.getByRole('slider').focus()
  await userEvent.keyboard('{Home}{PageUp}{PageUp}')
  await expect(await readBorders(step)).toEqual(['Noa 10.00, Ben 50.00'])

  await userEvent.click(canvas.getByRole('button', { name: 'Turn around' }))
  await expect(await readBorders(step)).toEqual(['Ben 50.00, Noa 10.00'])

  await userEvent.click(canvas.getByRole('button', { name: 'Ida comes' }))
  await expect(await readBorders(step)).toEqual([
    'Ben 50.00, Noa 10.00',
    'Noa 10.00, Ida 0.00',
  ])

  await userEvent.click(canvas.getByRole('button', { name: 'Noa leaves' }))
  await expect(await readBorders(step)).toEqual(['Ben 60.00, Ida 0.00'])
}

async function tellsTheAppAfterATip(step: PlayStep) {
  const { canvas, userEvent } = step

  tellApp.mockClear()
  canvas.getByRole('slider').focus()
  await userEvent.keyboard('{Home}{PageUp}{PageUp}')
  tellApp.mockClear()

  await userEvent.click(canvas.getByRole('button', { name: 'Add a tip' }))

  await expect(await readBorders(step)).toEqual(['Noa 11.00, Ben 55.00'])
  await expect(tellApp).toHaveBeenCalledTimes(1)
  await expect(tellApp).toHaveBeenCalledWith({ noa: 1100, ben: 5500 })
}

// An app that writes `value` anew on every screen and never takes an answer.
function StubbornApp() {
  const [answerCount, setAnswerCount] = useState(0)

  function countAnswer() {
    setAnswerCount(answerCount + 1)
  }

  return (
    <View>
      <BillSplitter
        onValueChange={countAnswer}
        people={[noa, ben]}
        total={6600}
        value={{ noa: 1000, ben: 5000 }}
      />
      <Text>{`Answers: ${answerCount}`}</Text>
    </View>
  )
}

function showStubbornApp() {
  return <StubbornApp />
}

async function tellsAStubbornAppOnce(step: PlayStep) {
  await waitForWidth()
  await waitForWidth()

  await expect(step.canvas.getByText('Answers: 1')).toBeVisible()
  await expect(await readBorders(step)).toEqual(['Noa 11.00, Ben 55.00'])
}

export const NoEndlessAnswers: Story = {
  render: showStubbornApp,
  play: tellsAStubbornAppOnce,
}

export const PeopleComeAndGo: Story = {
  render: showParty,
  play: keepsAmountsWithTheirPeople,
}

export const PeopleComeAndGoHeldByApp: Story = {
  render: showPartyHeldByApp,
  play: keepsAmountsWithTheirPeople,
}

export const TipAdded: Story = {
  render: showParty,
  play: tellsTheAppAfterATip,
}

export const TipAddedHeldByApp: Story = {
  render: showPartyHeldByApp,
  play: tellsTheAppAfterATip,
}

export const Dragged: Story = {
  play: givesAllToOneNeighbour,
}

export const TakenByFinger: Story = {
  play: keepsTheGripUnderTheFinger,
}

export const EvenThenAsked: Story = {
  play: splitsEvenlyAndAsks,
}

export const Keyboard: Story = {
  play: movesWithTheKeyboard,
}

export const RightToLeft: Story = {
  render: showRightToLeft,
  play: dragsRightToLeft,
}

export const Disabled: Story = {
  render: showFixed,
  play: staysFixed,
}
