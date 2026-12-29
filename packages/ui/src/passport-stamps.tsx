import { useCallback, useEffect, useState } from 'react'
import {
  Animated,
  Easing,
  type StyleProp,
  StyleSheet,
  useAnimatedValue,
  View,
  type ViewStyle,
} from 'react-native'
import { Announcement } from './announcement'
import { Button } from './button'
import type { Design } from './design'
import { prepareLooks, useLooks, useVibration } from './design-provider'
import { Icon } from './icon'
import { canUseNativeDriver } from './native-driver'
import { PassportPage, type StampLanding } from './passport-stamps-page'
import {
  countPages,
  describeStamp,
  findPageOfStamp,
  listNewStamps,
  listStampsOnPage,
  type PassportStamp,
} from './passport-stamps-rules'
import { Text } from './text'
import { useReducedMotion, useTimeScale } from './use-reduced-motion'
import { useRightToLeft } from './use-right-to-left'
import { useWords } from './use-words'

export type {
  InkColor,
  PassportStamp,
  StampShape,
} from './passport-stamps-rules'

// The app's list of words knows the words of the controls it uses, and no others.
declare module './language' {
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
  labels?: Partial<PassportStampsWords>
  style?: StyleProp<ViewStyle>
}

interface OpenBook {
  seenIds: readonly string[]
  page: number
  // The page that is still turning away, or the one that is coming back.
  turning: TurningPage | null
  landings: readonly StampLanding[]
  chosenId: string | null
  // Said to a screen reader.
  news: string
}

interface TurningPage {
  page: number
  goes: 'forward' | 'back'
}

const TURN_MILLISECONDS = 560
const MILLISECONDS_BETWEEN_STAMPS = 650

export function PassportStamps({
  title,
  stamps,
  onStampPress,
  disabled = false,
  labels,
  style,
}: PassportStampsProps) {
  const [book, setBook] = useState<OpenBook>({
    seenIds: listIds(stamps),
    page: countPages(stamps.length) - 1,
    turning: null,
    landings: [],
    chosenId: null,
    news: '',
  })
  const looks = useLooks(describeLooks)
  const vibrate = useVibration()
  const isMotionReduced = useReducedMotion()
  const words = useWords('passportStamps', englishWords, labels)
  const jolt = useAnimatedValue(0)

  const pageCount = countPages(stamps.length)
  const stampIds = listIds(stamps)

  if (hasSameIds(book.seenIds, stampIds) == false) {
    setBook(receiveStamps())
  }

  const { page, turning, landings } = book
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

  // A new stamp opens the book at its page, and comes down there.
  function receiveStamps(): OpenBook {
    const newStamps = listNewStamps(book.seenIds, stamps)
    const lastNewStamp = newStamps.at(-1)

    if (lastNewStamp == null) {
      return {
        ...book,
        seenIds: stampIds,
        page: Math.min(book.page, pageCount - 1),
        turning: null,
        landings: [],
        news: '',
      }
    }

    const newPage = findPageOfStamp(stampIds.indexOf(lastNewStamp.id))
    const turnsTo = planTurn(book.page, newPage)
    let waitForPage = 0

    if (turnsTo != null) {
      waitForPage = TURN_MILLISECONDS
    }

    const newOnThisPage = newStamps.filter(function isOnNewPage(stamp) {
      return findPageOfStamp(stampIds.indexOf(stamp.id)) == newPage
    })

    return {
      seenIds: stampIds,
      page: newPage,
      turning: turnsTo,
      landings: newOnThisPage.map(function waitForTurn(stamp, stampsBefore) {
        return {
          stampId: stamp.id,
          landsAfter: waitForPage + stampsBefore * MILLISECONDS_BETWEEN_STAMPS,
        }
      }),
      chosenId: null,
      news: words.newStamp(describeStamp(lastNewStamp)),
    }
  }

  function planTurn(from: number, to: number): TurningPage | null {
    if (from == to || isMotionReduced) {
      return null
    }

    if (to > from) {
      return { page: from, goes: 'forward' }
    }

    return { page: to, goes: 'back' }
  }

  function openPage(nextPage: number) {
    setBook({
      ...book,
      page: nextPage,
      turning: planTurn(page, nextPage),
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
        key={pageToDraw}
        landings={landings}
        onLandingEnd={forgetLanding}
        onStampPress={chooseStamp}
        onTouchPaper={feelStamp}
        pageNumber={pageToDraw + 1}
        stamps={listStampsOnPage(stamps, pageToDraw)}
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
    <View style={[looks.frame, disabled && looks.disabled, style]}>
      <Animated.View style={[looks.cover, bookMovement]}>
        <View style={[looks.sheet, looks.lowestSheet]} />
        <View style={[looks.sheet, looks.middleSheet]} />

        <View style={looks.openPage}>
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

      <View style={looks.foot}>
        <View style={looks.arrow}>
          {pageCount > 1 && (
            <Button
              disabled={disabled || page == 0}
              entrance="none"
              icon={<Icon name="chevron-left" />}
              label={words.previousPage}
              onPress={openPreviousPage}
              size="icon-lg"
              variant="ghost"
            />
          )}
        </View>

        <View style={looks.caption}>
          {chosenStamp != null && <StampFacts stamp={chosenStamp} />}
          {chosenStamp == null && (
            <>
              <Text style={looks.captionTitle}>
                {words.stampCount(stamps.length)}
              </Text>
              {pageCount > 1 && (
                <Text style={looks.captionLine}>
                  {words.pageOf(page + 1, pageCount)}
                </Text>
              )}
            </>
          )}
        </View>

        <View style={looks.arrow}>
          {pageCount > 1 && (
            <Button
              disabled={disabled || page == pageCount - 1}
              entrance="none"
              icon={<Icon name="chevron-right" />}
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
  const looks = useLooks(describeLooks)
  const { place, region, date, note } = stamp
  let whereAndWhen = date

  if (region != null && region != '') {
    whereAndWhen = `${region}, ${date}`
  }

  return (
    <>
      <Text style={looks.captionTitle}>{place}</Text>
      <Text style={looks.captionLine}>{whereAndWhen}</Text>
      {note != null && <Text style={looks.captionLine}>{note}</Text>}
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
  const looks = useLooks(describeLooks)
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
        looks.turningSheet,
        isRightToLeft && looks.turningFromTheRight,
        turnMovement,
      ]}
    >
      {children}
      <Animated.View style={[looks.turningShade, shadeMovement]} />
    </Animated.View>
  )
}

function listIds(stamps: readonly PassportStamp[]): string[] {
  return stamps.map(function readId(stamp) {
    return stamp.id
  })
}

function hasSameIds(
  seenIds: readonly string[],
  stampIds: readonly string[],
): boolean {
  if (seenIds.length != stampIds.length) {
    return false
  }

  return seenIds.every(function isInSamePlace(id, index) {
    return stampIds[index] == id
  })
}

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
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

  return looks
}

// A shadow is dark in every design.
const SHADE = '#000000'

prepareLooks(describeLooks)
