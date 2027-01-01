import {
  type ComponentRef,
  type ReactNode,
  useEffect,
  useRef,
  useState,
} from 'react'
import {
  type LayoutChangeEvent,
  Platform,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native'
import type { Design } from 'touchmade/design'
import { prepareStyles, useDesign, useStyles } from 'touchmade/design-provider'
import type { Feeling } from 'touchmade/vibration'

import copy from '@/copy/design-editor.json'
import { narrowestWindowWithMenu } from '@/docs/window/window-widths'
import { BookClass } from '@/pottery-studio/book-class'
import { ClassList } from '@/pottery-studio/class-list'
import { DayPicker } from '@/pottery-studio/day-picker'
import { FirstVisit } from '@/pottery-studio/first-visit'
import { KilnWatch } from '@/pottery-studio/kiln-watch'
import { MemberChat } from '@/pottery-studio/member-chat'
import { MembershipOffer } from '@/pottery-studio/membership-offer'
import { SeatsWeek } from '@/pottery-studio/seats-week'
import { StudentReview } from '@/pottery-studio/student-review'
import { StudioBar } from '@/pottery-studio/studio-bar'

import type { DesignSettings } from './settings'
import { SettingsScope } from './settings-scope'
import { type FeltMoment, TryOut } from './try-out'

interface SettingsBoardProps {
  settings: DesignSettings
}

const narrowestBoardWithTwoColumns = 700
const narrowestBoardWithThreeColumns = 1080

export function SettingsBoard({ settings }: SettingsBoardProps) {
  const [felt, setFelt] = useState<FeltMoment | null>(null)

  function rememberFeeling(feeling: Feeling) {
    setFelt(function countFeeling(before) {
      if (before == null || before.feeling != feeling) {
        return { feeling, count: 1 }
      }

      return { feeling, count: before.count + 1 }
    })
  }

  return (
    <SettingsScope settings={settings} onFeel={rememberFeeling}>
      <Board felt={felt} settings={settings} />
    </SettingsScope>
  )
}

interface BoardProps extends SettingsBoardProps {
  felt: FeltMoment | null
}

function Board({ felt, settings }: BoardProps) {
  const styles = useStyles(createStyles)
  const [boardWidth, setBoardWidth] = useState(0)
  const boardRef = useRef<ComponentRef<typeof View>>(null)
  const { focusRing } = useDesign()

  // The ring of the keys takes its color from the page, and the board has a
  // design of its own.
  useEffect(
    function giveRingTheColorOfTheBoard() {
      const board: unknown = boardRef.current

      if (Platform.OS == 'web' && board instanceof HTMLElement) {
        board.style.setProperty('--tm-focusRing', focusRing)
      }
    },
    [focusRing],
  )

  const viewport = useWindowDimensions()
  const isNarrow = viewport.width < narrowestWindowWithMenu

  function handleLayout(event: LayoutChangeEvent) {
    const measuredWidth = event.nativeEvent.layout.width

    // A hidden board has no width, and keeps the columns it had.
    if (measuredWidth > 0) {
      setBoardWidth(measuredWidth)
    }
  }

  return (
    <View
      aria-label={copy.board}
      ref={boardRef}
      role="region"
      style={[styles.board, isNarrow && styles.narrowBoard]}
      onLayout={handleLayout}
    >
      {boardWidth > 0 && (
        <>
          {/* Another entrance or speed draws it again, so it can be seen. */}
          <TryOut felt={felt} key={`${settings.entrance} ${settings.speed}`} />
          <StudioBar />
          <View style={styles.columns}>
            <StudioScreens boardWidth={boardWidth} />
          </View>
        </>
      )}
    </View>
  )
}

function StudioScreens({ boardWidth }: { boardWidth: number }) {
  if (boardWidth >= narrowestBoardWithThreeColumns) {
    return (
      <>
        <Column>
          <ClassList />
          <MemberChat />
          <FirstVisit />
        </Column>
        <Column>
          <BookClass />
          <MembershipOffer />
          <StudentReview />
        </Column>
        <Column>
          <DayPicker />
          <SeatsWeek />
          <KilnWatch />
        </Column>
      </>
    )
  }

  if (boardWidth >= narrowestBoardWithTwoColumns) {
    return (
      <>
        <Column>
          <ClassList />
          <SeatsWeek />
          <MemberChat />
          <KilnWatch />
        </Column>
        <Column>
          <BookClass />
          <DayPicker />
          <MembershipOffer />
          <FirstVisit />
        </Column>
      </>
    )
  }

  return (
    <Column>
      <ClassList />
      <BookClass />
      <SeatsWeek />
      <DayPicker />
      <MemberChat />
      <MembershipOffer />
      <KilnWatch />
      <StudentReview />
      <FirstVisit />
    </Column>
  )
}

function Column({ children }: { children: ReactNode }) {
  const styles = useStyles(createStyles)

  return <View style={styles.column}>{children}</View>
}

const BOARD_GAP = 16
const NARROW_PAGE_PADDING = 20

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    board: {
      width: '100%',
      minHeight: 900,
      gap: BOARD_GAP,
      padding: BOARD_GAP,
      borderWidth: 1,
      borderColor: design.border,
      borderRadius: 20,
      borderCurve: 'continuous',
      backgroundColor: design.sidebar,
    },
    // On a phone the board reaches both edges, and its cards stay in line with
    // the rest of the page.
    narrowBoard: {
      width: 'auto',
      marginHorizontal: -NARROW_PAGE_PADDING,
      paddingHorizontal: NARROW_PAGE_PADDING,
      borderStartWidth: 0,
      borderEndWidth: 0,
      borderRadius: 0,
    },
    columns: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: BOARD_GAP,
    },
    column: {
      flex: 1,
      minWidth: 0,
      gap: BOARD_GAP,
    },
  })

  return styles
}

prepareStyles(createStyles)
