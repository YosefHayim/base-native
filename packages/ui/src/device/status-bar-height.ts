import {
  Dimensions,
  Platform,
  StatusBar,
  useWindowDimensions,
} from 'react-native'

interface PhoneSize {
  width: number
  height: number
}

interface PhoneSizes {
  // The screen with its bars, and the part between them.
  screen: PhoneSize
  window: PhoneSize
  statusBar: number
  bottomBarAtStart: number
}

interface PhoneBars {
  top: number
  bottom: number
}

const bottomBarAtStart = readBottomBarAtStart()

function readBottomBarAtStart(): number {
  if (Platform.OS != 'android') {
    return 0
  }

  const bars = Dimensions.get('screen').height - Dimensions.get('window').height

  return Math.max(bars - readStatusBarAtStart(), 0)
}

// Stays the same number, also while an app hides the bar.
function readStatusBarAtStart(): number {
  return StatusBar.currentHeight ?? 0
}

// Android only tells how high its bars are together. When no more is left than
// the bar at the bottom had at the start, the app has hidden the one at the top.
export function splitBars(sizes: PhoneSizes): PhoneBars {
  const { screen, window, statusBar } = sizes
  const bars = Math.max(screen.height - window.height, 0)
  const isUpright = screen.height > screen.width
  const isOnlyBottomBarLeft =
    isUpright && Math.abs(bars - sizes.bottomBarAtStart) < 1

  if (isOnlyBottomBarLeft) {
    return { top: 0, bottom: bars }
  }

  const top = Math.min(statusBar, bars)

  return { top, bottom: bars - top }
}

// Both are zero in an app that draws under the bars itself, as new apps do on
// Android 15 and later.
export function readPhoneBars(): PhoneBars {
  if (Platform.OS != 'android') {
    return { top: 0, bottom: 0 }
  }

  return splitBars({
    screen: Dimensions.get('screen'),
    window: Dimensions.get('window'),
    statusBar: readStatusBarAtStart(),
    bottomBarAtStart,
  })
}

// Android measures a place from below the status bar. A modal that also covers
// the status bar starts above it, so there the place is this much lower.
export function readStatusBarHeight(): number {
  return readPhoneBars().top
}

// The room on such a modal, down to the bar at the bottom.
export function useModalSize(): PhoneSize {
  const { width, height } = useWindowDimensions()

  return { width, height: height + readStatusBarHeight() }
}
