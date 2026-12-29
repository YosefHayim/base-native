import { type ComponentType, useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { design } from 'touchmade/design'
import { Text } from 'touchmade/text'

import type { CatalogueHref } from '@/docs/component-groups'
import { HoverLink } from '@/docs/hover-link'
import { WindowBox } from '@/docs/window-box'
import type { WindowLook } from '@/docs/window-look'
import { ApprovalCardShowcase } from '@/pages/approval-card-showcase'
import { BillSplitterShowcase } from '@/pages/bill-splitter-showcase'
import { CalendarShowcase } from '@/pages/calendar-showcase'
import { ChartShowcase } from '@/pages/chart-showcase'
import { ChatInputShowcase } from '@/pages/chat-input-showcase'
import { CreditCardShowcase } from '@/pages/credit-card-showcase'
import { DayRingShowcase } from '@/pages/day-ring-showcase'
import { DialShowcase } from '@/pages/dial-showcase'
import { HabitGardenShowcase } from '@/pages/habit-garden-showcase'
import { JourneyLineShowcase } from '@/pages/journey-line-showcase'
import { MetricShowcase } from '@/pages/metric-showcase'
import { MoodSliderShowcase } from '@/pages/mood-slider-showcase'
import { ReceiptPrinterShowcase } from '@/pages/receipt-printer-showcase'
import { SavingsJarShowcase } from '@/pages/savings-jar-showcase'
import { SeatMapShowcase } from '@/pages/seat-map-showcase'
import { SunPathShowcase } from '@/pages/sun-path-showcase'
import { TapeMeasureShowcase } from '@/pages/tape-measure-showcase'
import { TimelineShowcase } from '@/pages/timeline-showcase'
import { VoiceOrbShowcase } from '@/pages/voice-orb-showcase'

import { SettingsPiece } from './settings-piece'
import { TeamPiece } from './team-piece'
import { narrowWindow } from './window-widths'

interface WallPiece {
  name: string
  href: CatalogueHref
  Piece: ComponentType
}

interface WallColumn {
  name: string
  pieces: WallPiece[]
  isLower: boolean
  windowLooks: WindowLook[]
}

const columnWidth = 316
const columnGap = 20
const wallHeight = 1510
const threeColumns = columnWidth * 3 + columnGap * 2
const fiveColumns = columnWidth * 5 + columnGap * 4
const sevenColumns = columnWidth * 7 + columnGap * 6

// A slow connection delivers the wall one column at a time. The wall is as wide
// as all its columns from the start, so a late column doesn't push the others.
const wallLooks: WindowLook[] = [
  { below: fiveColumns, look: { width: fiveColumns } },
  { below: narrowWindow, look: { width: threeColumns } },
]

const widerThanFive: WindowLook[] = [
  { below: fiveColumns, look: { display: 'none' } },
]

const notOnPhone: WindowLook[] = [
  { below: narrowWindow, look: { display: 'none' } },
]

const levelOnPhone: WindowLook[] = [
  { below: narrowWindow, look: { marginTop: 0 } },
]

// The middle column stays in the middle. A narrower window shows fewer.
const wallColumns: WallColumn[] = [
  {
    name: 'far-start',
    isLower: true,
    windowLooks: widerThanFive,
    pieces: [
      {
        name: 'Mood slider',
        href: '/components/mood-slider',
        Piece: MoodSliderShowcase,
      },
      {
        name: 'Tape measure',
        href: '/components/tape-measure',
        Piece: TapeMeasureShowcase,
      },
      {
        name: 'Habit garden',
        href: '/components/habit-garden',
        Piece: HabitGardenShowcase,
      },
    ],
  },
  {
    name: 'start',
    isLower: false,
    windowLooks: notOnPhone,
    pieces: [
      {
        name: 'Credit card',
        href: '/components/credit-card',
        Piece: CreditCardShowcase,
      },
      {
        name: 'Bill splitter',
        href: '/components/bill-splitter',
        Piece: BillSplitterShowcase,
      },
      {
        name: 'Timeline',
        href: '/components/timeline',
        Piece: TimelineShowcase,
      },
    ],
  },
  {
    name: 'before-middle',
    isLower: true,
    windowLooks: levelOnPhone,
    pieces: [
      { name: 'Metric', href: '/components/metric', Piece: MetricShowcase },
      {
        name: 'Day ring',
        href: '/components/day-ring',
        Piece: DayRingShowcase,
      },
      { name: 'Item', href: '/components/item', Piece: TeamPiece },
      {
        name: 'Voice orb',
        href: '/components/voice-orb',
        Piece: VoiceOrbShowcase,
      },
    ],
  },
  {
    name: 'middle',
    isLower: false,
    windowLooks: [],
    pieces: [
      {
        name: 'Calendar',
        href: '/components/calendar',
        Piece: CalendarShowcase,
      },
      {
        name: 'Approval card',
        href: '/components/approval-card',
        Piece: ApprovalCardShowcase,
      },
      {
        name: 'Sun path',
        href: '/components/sun-path',
        Piece: SunPathShowcase,
      },
    ],
  },
  {
    name: 'after-middle',
    isLower: true,
    windowLooks: levelOnPhone,
    pieces: [
      { name: 'Chart', href: '/components/chart', Piece: ChartShowcase },
      { name: 'Dial', href: '/components/dial', Piece: DialShowcase },
      {
        name: 'Chat input',
        href: '/components/chat-input',
        Piece: ChatInputShowcase,
      },
    ],
  },
  {
    name: 'end',
    isLower: false,
    windowLooks: notOnPhone,
    pieces: [
      { name: 'Switch', href: '/components/switch', Piece: SettingsPiece },
      {
        name: 'Seat map',
        href: '/components/seat-map',
        Piece: SeatMapShowcase,
      },
      {
        name: 'Savings jar',
        href: '/components/savings-jar',
        Piece: SavingsJarShowcase,
      },
    ],
  },
  {
    name: 'far-end',
    isLower: true,
    windowLooks: widerThanFive,
    pieces: [
      {
        name: 'Journey line',
        href: '/components/journey-line',
        Piece: JourneyLineShowcase,
      },
      {
        name: 'Receipt printer',
        href: '/components/receipt-printer',
        Piece: ReceiptPrinterShowcase,
      },
    ],
  },
]

export function ComponentWall() {
  return (
    <WindowBox id="front-wall" style={looks.wall} windowLooks={wallLooks}>
      {wallColumns.map(showColumn)}
    </WindowBox>
  )
}

function showColumn({ name, pieces, isLower, windowLooks }: WallColumn) {
  return (
    <WindowBox
      key={name}
      id={`front-wall-${name}`}
      style={[looks.column, isLower && looks.lowerColumn]}
      windowLooks={windowLooks}
    >
      {pieces.map(showPiece)}
    </WindowBox>
  )
}

function showPiece(piece: WallPiece) {
  return <PieceWithName key={piece.href} piece={piece} />
}

function PieceWithName({ piece }: { piece: WallPiece }) {
  const [isPointedAt, setIsPointedAt] = useState(false)
  const [isNameFocused, setIsNameFocused] = useState(false)

  const { Piece } = piece
  const isNameShown = isPointedAt || isNameFocused

  return (
    <View
      onPointerEnter={function showName() {
        setIsPointedAt(true)
      }}
      onPointerLeave={function hideName() {
        setIsPointedAt(false)
      }}
    >
      <Piece />

      <View
        style={looks.namePlace}
        onBlur={function hideName() {
          setIsNameFocused(false)
        }}
        onFocus={function showName() {
          setIsNameFocused(true)
        }}
      >
        <HoverLink
          href={piece.href}
          hoveredStyle={null}
          style={[looks.nameLink, isNameShown && looks.shownNameLink]}
        >
          <Text style={looks.name}>{piece.name}</Text>
        </HoverLink>
      </View>
    </View>
  )
}

const looks = StyleSheet.create({
  wall: {
    width: sevenColumns,
    maxHeight: wallHeight,
    flexDirection: 'row',
    alignSelf: 'center',
    gap: columnGap,
    paddingTop: 18,
  },
  column: {
    width: columnWidth,
    gap: columnGap,
  },
  lowerColumn: {
    marginTop: 40,
  },
  namePlace: {
    position: 'absolute',
    top: -13,
    end: 24,
    zIndex: 1,
  },
  nameLink: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    backgroundColor: design.foreground,
    opacity: 0,
  },
  shownNameLink: {
    opacity: 1,
  },
  name: {
    color: design.background,
    fontSize: 12,
    fontWeight: '500',
  },
})
