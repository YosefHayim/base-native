import type { Meta, StoryObj } from '@storybook/react-native'
import type { ReactNode } from 'react'
import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native'
import { expect } from 'storybook/test'
import { Alert, AlertTitle } from 'touchmade/alert'
import { AspectRatio } from 'touchmade/aspect-ratio'
import { Attachment } from 'touchmade/attachment'
import { Badge } from 'touchmade/badge'
import { Bubble } from 'touchmade/bubble'
import { ButtonGroup } from 'touchmade/button-group'
import { Card } from 'touchmade/card'
import { Carousel } from 'touchmade/carousel'
import { Collapsible } from 'touchmade/collapsible'
import { Item } from 'touchmade/item'
import { Kbd } from 'touchmade/kbd'
import { Label } from 'touchmade/label'
import { Marker } from 'touchmade/marker'
import { Menubar } from 'touchmade/menubar'
import { MessageScroller } from 'touchmade/message-scroller'
import { NativeSelect } from 'touchmade/native-select'
import { NavigationMenu } from 'touchmade/navigation-menu'
import { Pagination } from 'touchmade/pagination'
import { PullToRefresh } from 'touchmade/pull-to-refresh'
import { RadioGroup } from 'touchmade/radio-group'
import { ScrollArea } from 'touchmade/scroll-area'
import { Skeleton } from 'touchmade/skeleton'
import { Spinner } from 'touchmade/spinner'
import { Text } from 'touchmade/text'
import { ToggleGroup } from 'touchmade/toggle-group'

import { waitForFirstLayout } from '@/stories/steps/wait'

const ROW_WIDTH = 300
const PICTURE_SIDE = 40
const LINE_HEIGHT = 12
const WORDS = 'Two loaves'
const KEY = 'K'

const PULL_CUES = {
  pullingCue: 'Pull',
  readyCue: 'Release',
  refreshingCue: 'Loading',
  doneCue: 'Done',
}

const styles = StyleSheet.create({
  page: {
    gap: 8,
  },
  row: {
    flexDirection: 'row',
    width: ROW_WIDTH,
  },
  picture: {
    width: PICTURE_SIDE,
    height: PICTURE_SIDE,
  },
  rest: {
    flex: 1,
  },
  // A bubble leaves a part of the chat free.
  asWideAsItCan: {
    maxWidth: '100%',
  },
  half: {
    width: '50%',
  },
  lineInTheRest: {
    flex: 1,
    height: LINE_HEIGHT,
  },
  halfALine: {
    width: '50%',
    height: LINE_HEIGHT,
  },
  lineInTheMiddle: {
    alignSelf: 'center',
    width: PICTURE_SIDE,
    height: LINE_HEIGHT,
  },
})

interface PlacedProps {
  style: StyleProp<ViewStyle>
}

interface RowProps {
  name: string
  children: ReactNode
}

function Row({ name, children }: RowProps) {
  return (
    <View style={styles.row} testID={name}>
      <View style={styles.picture} />
      {children}
    </View>
  )
}

function EveryPart({ style }: PlacedProps) {
  const words = <Text>{WORDS}</Text>

  return (
    <View style={styles.page}>
      <Row name="alert">
        <Alert entrance="none" style={style}>
          <AlertTitle>{WORDS}</AlertTitle>
        </Alert>
      </Row>
      <Row name="aspect ratio">
        <AspectRatio entrance="none" ratio={4} style={style}>
          {words}
        </AspectRatio>
      </Row>
      <Row name="card">
        <Card entrance="none" style={style}>
          {words}
        </Card>
      </Row>
      <Row name="marker">
        <Marker entrance="none" style={style}>
          {WORDS}
        </Marker>
      </Row>
      <Row name="pagination">
        <Pagination entrance="none" style={style}>
          {words}
        </Pagination>
      </Row>
      <Row name="attachment">
        <Attachment entrance="none" style={style}>
          {words}
        </Attachment>
      </Row>
      <Row name="bubble">
        <Bubble entrance="none" style={[styles.asWideAsItCan, style]}>
          {words}
        </Bubble>
      </Row>
      <Row name="button group">
        <ButtonGroup entrance="none" style={style}>
          {words}
        </ButtonGroup>
      </Row>
      <Row name="carousel">
        <Carousel entrance="none" style={style}>
          {words}
        </Carousel>
      </Row>
      <Row name="collapsible">
        <Collapsible entrance="none" style={style}>
          {words}
        </Collapsible>
      </Row>
      <Row name="item">
        <Item entrance="none" style={style}>
          {words}
        </Item>
      </Row>
      <Row name="label">
        <Label entrance="none" style={style}>
          {WORDS}
        </Label>
      </Row>
      <Row name="menubar">
        <Menubar entrance="none" style={style}>
          {words}
        </Menubar>
      </Row>
      <Row name="message scroller">
        <MessageScroller entrance="none" style={style}>
          {words}
        </MessageScroller>
      </Row>
      <Row name="native select">
        <NativeSelect entrance="none" label="Bread" style={style}>
          {null}
        </NativeSelect>
      </Row>
      <Row name="navigation menu">
        <NavigationMenu entrance="none" style={style}>
          {words}
        </NavigationMenu>
      </Row>
      <Row name="pull to refresh">
        <PullToRefresh cues={PULL_CUES} entrance="none" style={style}>
          {words}
        </PullToRefresh>
      </Row>
      <Row name="radio group">
        <RadioGroup entrance="none" label="Bread" style={style}>
          {words}
        </RadioGroup>
      </Row>
      <Row name="scroll area">
        <ScrollArea entrance="none" style={style}>
          {words}
        </ScrollArea>
      </Row>
      <Row name="skeleton">
        <Skeleton entrance="none" style={style} />
      </Row>
      <Row name="spinner">
        <Spinner entrance="none" label="Two loaves" style={style} />
      </Row>
      <Row name="toggle group">
        <ToggleGroup entrance="none" label="Bread" style={style} type="single">
          {words}
        </ToggleGroup>
      </Row>
    </View>
  )
}

const PARTS = [
  'alert',
  'aspect ratio',
  'card',
  'marker',
  'pagination',
  'attachment',
  'bubble',
  'button group',
  'carousel',
  'collapsible',
  'item',
  'label',
  'menubar',
  'message scroller',
  'native select',
  'navigation menu',
  'pull to refresh',
  'radio group',
  'scroll area',
  'skeleton',
  'spinner',
  'toggle group',
]

const meta = {
  title: 'Room in a row',
  component: EveryPart,
  args: {
    style: styles.rest,
  },
} satisfies Meta<typeof EveryPart>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]
type Canvas = PlayStep['canvas']

// The part that is seen lies in the box of its entrance.
function measurePart(canvas: Canvas, name: string) {
  const entranceBox = canvas.getByTestId(name).children[1]
  const seenBox = entranceBox?.firstElementChild

  if (seenBox == null) {
    throw new Error(`There is no ${name} in its row.`)
  }

  return seenBox.getBoundingClientRect()
}

function listPartsOfAnotherWidth(canvas: Canvas, width: number) {
  return PARTS.filter(function hasAnotherWidth(name) {
    return Math.abs(measurePart(canvas, name).width - width) > 1
  })
}

export const TheRestOfTheRow: Story = {
  async play({ canvas }) {
    await waitForFirstLayout()

    const partsThatDoNotFillTheRest = listPartsOfAnotherWidth(
      canvas,
      ROW_WIDTH - PICTURE_SIDE,
    )

    await expect(partsThatDoNotFillTheRest).toEqual([])
  },
}

export const HalfOfTheRow: Story = {
  args: {
    style: styles.half,
  },
  async play({ canvas }) {
    await waitForFirstLayout()

    const partsThatAreNotHalf = listPartsOfAnotherWidth(canvas, ROW_WIDTH / 2)

    await expect(partsThatAreNotHalf).toEqual([])

    const rowsThatAreTooWide = PARTS.filter(function isTooWide(name) {
      return canvas.getByTestId(name).scrollWidth > ROW_WIDTH
    })

    await expect(rowsThatAreTooWide).toEqual([])
  },
}

function Lines() {
  return (
    <View style={styles.page}>
      <Row name="line in the rest">
        <Skeleton entrance="none" style={styles.lineInTheRest} />
      </Row>
      <Row name="half a line">
        <Skeleton entrance="none" style={styles.halfALine} />
      </Row>
      <Row name="line in the middle">
        <Skeleton entrance="none" style={styles.lineInTheMiddle} />
      </Row>
      <Row name="badge">
        <Badge entrance="none" style={styles.rest}>
          {WORDS}
        </Badge>
      </Row>
      <Row name="key">
        <Kbd entrance="none" style={styles.rest}>
          {KEY}
        </Kbd>
      </Row>
    </View>
  )
}

export const ALineKeepsItsHeight: Story = {
  render: Lines,
  async play({ canvas }) {
    await waitForFirstLayout()

    const rest = measurePart(canvas, 'line in the rest')
    const half = measurePart(canvas, 'half a line')
    const middle = measurePart(canvas, 'line in the middle')
    const row = canvas.getByTestId('line in the middle').getBoundingClientRect()
    const spaceAbove = (PICTURE_SIDE - LINE_HEIGHT) / 2

    await expect(rest.width).toBeCloseTo(ROW_WIDTH - PICTURE_SIDE, 0)
    await expect(rest.height).toBe(LINE_HEIGHT)
    await expect(half.width).toBeCloseTo(ROW_WIDTH / 2, 0)
    await expect(half.height).toBe(LINE_HEIGHT)
    await expect(middle.top - row.top).toBeCloseTo(spaceAbove, 0)
  },
}

export const ABadgeFillsTheRowAndStaysLow: Story = {
  render: Lines,
  async play({ canvas }) {
    await waitForFirstLayout()

    const badge = measurePart(canvas, 'badge')
    const key = measurePart(canvas, 'key')

    await expect(badge.width).toBeCloseTo(ROW_WIDTH - PICTURE_SIDE, 0)
    await expect(badge.height).toBeLessThan(PICTURE_SIDE)
    await expect(key.width).toBeCloseTo(ROW_WIDTH - PICTURE_SIDE, 0)
    await expect(key.height).toBeLessThan(PICTURE_SIDE)
  },
}
