import type { Theme } from 'base-native/theme'
import {
  prepareLooks,
  ThemeProvider,
  useLooks,
} from 'base-native/theme-provider'
import { type ReactNode, useMemo, useState, useSyncExternalStore } from 'react'
import {
  type LayoutChangeEvent,
  Platform,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native'

import copy from '@/copy/theme-editor.json'
import {
  readBuiltPageTheme,
  readThemeMode,
  subscribeToTheme,
} from '@/docs/theme-document'
import { narrowestWindowWithMenu } from '@/docs/window-widths'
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

import { createThemeFromSettings, type ThemeSettings } from './settings'

interface ThemedBoardProps {
  settings: ThemeSettings
}

const narrowestBoardWithTwoColumns = 700
const narrowestBoardWithThreeColumns = 1080

export function ThemedBoard({ settings }: ThemedBoardProps) {
  const { brand, corners, density } = settings
  const shownMode = useShownMode(settings.colorMode)

  const chosenTheme = useMemo(
    function createChosenTheme() {
      return createThemeFromSettings({ brand, corners, density })
    },
    [brand, corners, density],
  )

  // The outermost theme colors the whole web page. This one repeats the docs'
  // own colors, so the chosen theme stays inside the board.
  return (
    <ThemeProvider colorMode="system">
      <ThemeProvider colorMode={shownMode} theme={chosenTheme}>
        <Board />
      </ThemeProvider>
    </ThemeProvider>
  )
}

// The docs have their own light and dark button, which wins over the device.
function useShownMode(chosenMode: ThemeSettings['colorMode']) {
  const docsMode = useSyncExternalStore(
    subscribeToTheme,
    readThemeMode,
    readBuiltPageTheme,
  )

  if (chosenMode == 'system' && Platform.OS == 'web') {
    return docsMode
  }

  return chosenMode
}

function Board() {
  const looks = useLooks(describeLooks)
  const [boardWidth, setBoardWidth] = useState(0)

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
      role="region"
      style={[looks.board, isNarrow && looks.narrowBoard]}
      onLayout={handleLayout}
    >
      {boardWidth > 0 && (
        <>
          <StudioBar />
          <View style={looks.columns}>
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
  const looks = useLooks(describeLooks)

  return <View style={looks.column}>{children}</View>
}

const BOARD_GAP = 16
const NARROW_PAGE_PADDING = 20

function describeLooks(theme: Theme) {
  const looks = StyleSheet.create({
    board: {
      width: '100%',
      minHeight: 900,
      gap: BOARD_GAP,
      padding: BOARD_GAP,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 20,
      borderCurve: 'continuous',
      backgroundColor: theme.sidebar,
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

  return looks
}

prepareLooks(describeLooks)
