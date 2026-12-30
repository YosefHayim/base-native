import { useCallback, useEffect, useState } from 'react'
import {
  Animated,
  Easing,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import { Button } from '../buttons/button'
import type { Design } from '../design/design'
import {
  prepareStyles,
  useStyles,
  useVibration,
} from '../design/design-provider'
import { Announcement } from '../device/announcement'
import { canUseNativeDriver } from '../device/native-driver'
import { useAnimatedValue } from '../hooks/use-animated-value'
import { useReducedMotion, useTimeScale } from '../hooks/use-reduced-motion'
import { useRightToLeft } from '../hooks/use-right-to-left'
import { useWords } from '../hooks/use-words'
import { ChevronLeftIcon } from '../icons/single/chevron-left-glyph'
import { ChevronRightIcon } from '../icons/single/chevron-right-glyph'
import { Text } from '../words-and-labels/text'
import {
  isEveryStampSeated,
  listNewIds,
  listStampsOnPage,
  type OpenBook,
  planTurn,
  receiveStamps,
  TURN_MILLISECONDS,
  type TurningPage,
} from './passport-stamps-book'
import { PassportPage } from './passport-stamps-page'
import {
  countPages,
  describeStamp,
  type PassportStamp,
} from './passport-stamps-rules'

export type {
  InkColor,
  PassportStamp,
  StampShape,
} from './passport-stamps-rules'

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    passportStamps: PassportStampsWords
  }
}

export interface PassportStampsWords {
  stampCount: (count: number) => string
  pageOf: (page: number, total: number) => string
  noStamps: string
  nextPage: string
  previousPage: string
  newStamp: (stamp: string) => string
}

const englishWords = {
  stampCount(count: number) {
    if (count == 1) {
      return '1 stamp'
    }

    return `${count} stamps`
  },
  pageOf(page: number, total: number) {
    return `Page ${page} of ${total}`
  },
  noStamps: 'No stamps yet',
  // Only heard, with a screen reader.
  nextPage: 'Next page',
  previousPage: 'Previous page',
  newStamp(stamp: string) {
    return `New stamp: ${stamp}`
  },
}

interface PassportStampsProps {
  title: string
  stamps: readonly PassportStamp[]
  onStampPress?: (stamp: PassportStamp) => void
  disabled?: boolean
  words?: Partial<PassportStampsWords>
  style?: StyleProp<ViewStyle>
}

interface SpokenBook extends OpenBook {
  // Said to a screen reader.
  news: string
}

export function PassportStamps({
  title,
  stamps,
  onStampPress,
  disabled = false,
  words: passedWords,
  style,
}: PassportStampsProps) {
  const [book, setBook] = useState<SpokenBook>({
    seats: listIds(stamps),
    page: countPages(stamps.length) - 1,
    turning: null,
    landings: [],
    chosenId: null,
    news: '',
  })
  const styles = useStyles(createStyles)
  const vibrate = useVibration()
  const isMotionReduced = useReducedMotion()
  const words = useWords('passportStamps', englishWords, passedWords)
  const jolt = useAnimatedValue(0)

  const { seats, page, turning, landings } = book
  const pageCount = countPages(seats.length)
  const stampIds = listIds(stamps)

  if (isEveryStampSeated(seats, stampIds) == false) {
    const nextBook = receiveStamps({ book, stampIds, isMotionReduced })

    setBook({ ...nextBook, news: describeNewStamp() })
  }

  const chosenStamp = stamps.find(function isChosen(stamp) {
    return stamp.id == book.chosenId
  })

  const feelStamp = useCallback(
    function feelStamp() {
      vibrate('tick')
      jolt.setValue(1)

      Animated.spring(jolt, {
        toValue: 0,
        stiffness: 380,
        damping: 12,
        mass: 0.7,
        useNativeDriver: canUseNativeDriver(),
      }).start()
    },
    [jolt, vibrate],
  )

  const forgetLanding = useCallback(function forgetLanding(stampId: string) {
    setBook(function dropLanding(current) {
      const otherLandings = current.landings.filter(function isOther(landing) {
        return landing.stampId != stampId
      })

      return { ...current, landings: otherLandings }
    })
  }, [])

  const finishTurn = useCallback(function finishTurn() {
    setBook(function layPageFlat(current) {
      return { ...current, turning: null }
    })
  }, [])

  function describeNewStamp(): string {
    const lastNewId = listNewIds(seats, stampIds).at(-1)
    const newStamp = stamps.find(function isNewest(stamp) {
      return stamp.id == lastNewId
    })

    if (newStamp == null) {
      return ''
    }

    return words.newStamp(describeStamp(newStamp))
  }

  function openPage(nextPage: number) {
    setBook({
      ...book,
      page: nextPage,
      turning: planTurn({ from: page, to: nextPage, isMotionReduced }),
      landings: [],
      chosenId: null,
      news: words.pageOf(nextPage + 1, pageCount),
    })
  }

  function openNextPage() {
    openPage(page + 1)
  }

  function openPreviousPage() {
    openPage(page - 1)
  }

  function chooseStamp(stamp: PassportStamp) {
    onStampPress?.(stamp)

    if (book.chosenId == stamp.id) {
      setBook({ ...book, chosenId: null, news: '' })

      return
    }

    setBook({ ...book, chosenId: stamp.id, news: stamp.note ?? '' })
  }

  function drawPage(pageToDraw: number) {
    return (
      <PassportPage
        chosenId={book.chosenId}
        disabled={disabled}
        emptyWords={words.noStamps}
        isBookEmpty={stamps.length == 0}
        key={pageToDraw}
        landings={landings}
        onLandingEnd={forgetLanding}
        onStampPress={chooseStamp}
        onTouchPaper={feelStamp}
        pageNumber={pageToDraw + 1}
        seatedStamps={listStampsOnPage(seats, stamps, pageToDraw)}
        title={title}
      />
    )
  }

  // While a page comes back, the one that it will cover still lies there.
  let lyingPage = page

  if (turning?.goes == 'back') {
    lyingPage = Math.min(page + 1, pageCount - 1)
  }

  const bookMovement = {
    transform: [
      {
        translateY: jolt.interpolate({
          inputRange: [0, 1],
          outputRange: [0, 4],
        }),
      },
      {
        scale: jolt.interpolate({
          inputRange: [0, 1],
          outputRange: [1, 0.99],
        }),
      },
    ],
  }

  return (
    <View style={[styles.frame, disabled && styles.disabled, style]}>
      <Animated.View style={[styles.cover, bookMovement]}>
        <View style={[styles.sheet, styles.lowestSheet]} />
        <View style={[styles.sheet, styles.middleSheet]} />

        <View style={styles.openPage}>
          {drawPage(lyingPage)}

          {turning != null && (
            <TurningSheet
              goes={turning.goes}
              key={`${turning.goes} ${turning.page}`}
              onEnd={finishTurn}
            >
              {drawPage(turning.page)}
            </TurningSheet>
          )}
        </View>
      </Animated.View>

      <View style={styles.foot}>
        <View style={styles.arrow}>
          {pageCount > 1 && (
            <Button
              disabled={disabled || page == 0}
              entrance="none"
              icon={<ChevronLeftIcon />}
              label={words.previousPage}
              onPress={openPreviousPage}
              size="icon-lg"
              variant="ghost"
            />
          )}
        </View>

        <View style={styles.caption}>
          {chosenStamp != null && <StampFacts stamp={chosenStamp} />}
          {chosenStamp == null && (
            <>
              <Text style={styles.captionTitle}>
                {words.stampCount(stamps.length)}
              </Text>
              {pageCount > 1 && (
                <Text style={styles.captionLine}>
                  {words.pageOf(page + 1, pageCount)}
                </Text>
              )}
            </>
          )}
        </View>

        <View style={styles.arrow}>
          {pageCount > 1 && (
            <Button
              disabled={disabled || page == pageCount - 1}
              entrance="none"
              icon={<ChevronRightIcon />}
              label={words.nextPage}
              onPress={openNextPage}
              size="icon-lg"
              variant="ghost"
            />
          )}
        </View>
      </View>

      <Announcement words={book.news} />
    </View>
  )
}

function StampFacts({ stamp }: { stamp: PassportStamp }) {
  const styles = useStyles(createStyles)
  const { place, region, date, note } = stamp
  let whereAndWhen = date

  if (region != null && region != '') {
    whereAndWhen = `${region}, ${date}`
  }

  return (
    <>
      <Text style={styles.captionTitle}>{place}</Text>
      <Text style={styles.captionLine}>{whereAndWhen}</Text>
      {note != null && <Text style={styles.captionLine}>{note}</Text>}
    </>
  )
}

interface TurningSheetProps {
  goes: TurningPage['goes']
  onEnd: () => void
  children: React.ReactNode
}

// Turns around the thread of the book, away from the reader or back again.
function TurningSheet({ goes, onEnd, children }: TurningSheetProps) {
  const styles = useStyles(createStyles)
  const timeScale = useTimeScale()
  const isRightToLeft = useRightToLeft()
  const lift = useAnimatedValue(Number(goes == 'back'))

  useEffect(
    function turn() {
      const turning = Animated.timing(lift, {
        toValue: Number(goes == 'forward'),
        duration: TURN_MILLISECONDS * timeScale,
        easing: Easing.inOut(Easing.quad),
        useNativeDriver: canUseNativeDriver(),
      })

      turning.start(function layFlat({ finished }) {
        if (finished) {
          onEnd()
        }
      })

      return function stopTurning() {
        turning.stop()
      }
    },
    [goes, lift, onEnd, timeScale],
  )

  let upright = '-92deg'

  if (isRightToLeft) {
    upright = '92deg'
  }

  const turnMovement = {
    transform: [
      { perspective: 1100 },
      {
        rotateY: lift.interpolate({
          inputRange: [0, 1],
          outputRange: ['0deg', upright],
        }),
      },
    ],
  }

  const shadeMovement = {
    opacity: lift.interpolate({ inputRange: [0, 1], outputRange: [0, 0.45] }),
  }

  return (
    <Animated.View
      accessibilityElementsHidden
      aria-hidden
      importantForAccessibility="no-hide-descendants"
      inert
      style={[
        styles.turningSheet,
        isRightToLeft && styles.turningFromTheRight,
        turnMovement,
      ]}
    >
      {children}
      <Animated.View style={[styles.turningShade, shadeMovement]} />
    </Animated.View>
  )
}

function listIds(stamps: readonly PassportStamp[]): string[] {
  return stamps.map(function readId(stamp) {
    return stamp.id
  })
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    frame: {
      width: '100%',
      maxWidth: 360,
      gap: 14,
    },
    disabled: {
      opacity: design.disabledOpacity,
    },
    // The cover looks out around the pages, as in a real booklet.
    cover: {
      width: '100%',
      aspectRatio: 0.7,
      paddingVertical: 7,
      paddingStart: 4,
      paddingEnd: 11,
      borderStartStartRadius: 6,
      borderEndStartRadius: 6,
      borderStartEndRadius: 18,
      borderEndEndRadius: 18,
      borderCurve: 'continuous',
      backgroundColor: design.primary,
      boxShadow: design.panelShadow,
    },
    openPage: {
      flex: 1,
    },
    sheet: {
      position: 'absolute',
      start: 4,
      top: 7,
      bottom: 7,
      borderStartEndRadius: 11,
      borderEndEndRadius: 11,
      borderEndWidth: 1,
      borderColor: design.switchTrack,
      backgroundColor: design.secondary,
    },
    lowestSheet: {
      end: 6,
    },
    middleSheet: {
      end: 8.5,
    },
    turningSheet: {
      ...StyleSheet.absoluteFill,
      zIndex: 3,
      transformOrigin: 'left',
      pointerEvents: 'none',
    },
    turningFromTheRight: {
      transformOrigin: 'right',
    },
    turningShade: {
      ...StyleSheet.absoluteFill,
      borderRadius: 11,
      backgroundColor: SHADE,
    },
    foot: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: 8,
    },
    arrow: {
      width: 44,
      minHeight: 44,
      alignItems: 'center',
      justifyContent: 'center',
    },
    // Room for a stamp with a note, so reading one moves nothing.
    caption: {
      flex: 1,
      minHeight: 66,
      alignItems: 'center',
      paddingTop: 2,
    },
    captionTitle: {
      color: design.foreground,
      fontSize: 16,
      fontWeight: '600',
      lineHeight: 22,
      textAlign: 'center',
    },
    captionLine: {
      color: design.mutedForeground,
      fontSize: 14,
      lineHeight: 20,
      textAlign: 'center',
    },
  })

  return styles
}

// A shadow is dark in every design.
const SHADE = '#000000'

prepareStyles(createStyles)
