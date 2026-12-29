import { useEffect, useRef, useState } from 'react'
import {
  type LayoutChangeEvent,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  Pressable,
  ScrollView,
  type ScrollViewInstance,
  StyleSheet,
  View,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareLooks, useLooks } from '../design/design-provider'
import { useReducedMotion } from '../hooks/use-reduced-motion'
import { Text } from '../words-and-labels/text'
import { PageSheet, type RenderPage } from './document-viewer-page'
import {
  countHitsByPage,
  type DocumentHit,
  type DocumentPage,
} from './document-viewer-rules'
import type { DocumentViewerWords } from './document-viewer-words'

interface SmallPagesProps {
  pages: readonly DocumentPage[]
  renderPage: RenderPage | undefined
  hits: readonly DocumentHit[]
  pageNumber: number
  onPagePress: (pageNumber: number) => void
  // Beside the pages where there is room, under them on a phone.
  orientation: 'vertical' | 'horizontal'
  words: DocumentViewerWords
}

export function SmallPages({
  pages,
  renderPage,
  hits,
  pageNumber,
  onPagePress,
  orientation,
  words,
}: SmallPagesProps) {
  const looks = useLooks(describeLooks)
  const isMotionReduced = useReducedMotion()
  const scrollRef = useRef<ScrollViewInstance | null>(null)
  const lastOffset = useRef(0)
  const [room, setRoom] = useState(FIRST_ROOM)
  const [offset, setOffset] = useState(0)

  const isVertical = orientation == 'vertical'
  const slotLength = readSlotLength(pages, isVertical)
  const hitCounts = countHitsByPage(hits)
  const firstDrawn = Math.floor(offset / slotLength) - SPARE_PAGES
  const lastDrawn = Math.ceil((offset + room) / slotLength) + SPARE_PAGES

  useEffect(
    function keepShownPageInSight() {
      const middle = (pageNumber - 0.5) * slotLength + LIST_PADDING
      const target = Math.max(middle - room / 2, 0)
      const isNear = Math.abs(target - lastOffset.current) < room * 1.5
      const animated = isNear && isMotionReduced == false

      if (isVertical) {
        scrollRef.current?.scrollTo({ y: target, animated })
        return
      }

      scrollRef.current?.scrollTo({ x: target, animated })
    },
    [isMotionReduced, isVertical, pageNumber, room, slotLength],
  )

  function measureRoom(event: LayoutChangeEvent) {
    const { width, height } = event.nativeEvent.layout

    if (isVertical) {
      setRoom(height)
      return
    }

    setRoom(width)
  }

  function followScroll(event: NativeSyntheticEvent<NativeScrollEvent>) {
    const { x, y } = event.nativeEvent.contentOffset
    let nextOffset = x

    if (isVertical) {
      nextOffset = y
    }

    lastOffset.current = nextOffset

    // A new picture is only needed after a whole page has gone by.
    if (Math.abs(nextOffset - offset) > slotLength) {
      setOffset(nextOffset)
    }
  }

  return (
    <View
      onLayout={measureRoom}
      style={[
        looks.frame,
        isVertical && looks.column,
        isVertical == false && looks.strip,
      ]}
    >
      <ScrollView
        contentContainerStyle={looks.list}
        dir="ltr"
        horizontal={isVertical == false}
        onScroll={followScroll}
        ref={scrollRef}
        scrollEventThrottle={32}
        showsHorizontalScrollIndicator={false}
        showsVerticalScrollIndicator={false}
      >
        {pages.map(function showSlot(page, position) {
          const isDrawn = position >= firstDrawn && position <= lastDrawn
          let slotSize: { height: number } | { width: number } = {
            width: slotLength,
          }

          if (isVertical) {
            slotSize = { height: slotLength }
          }

          return (
            <View key={page.id} style={[looks.slot, slotSize]}>
              {isDrawn && (
                <SmallPage
                  hitCount={hitCounts.get(position + 1) ?? 0}
                  hits={hits.filter(function isOnPage(hit) {
                    return hit.pageNumber == position + 1
                  })}
                  label={words.formatPage(position + 1, pages.length)}
                  onPress={onPagePress}
                  page={page}
                  pageNumber={position + 1}
                  renderPage={renderPage}
                  shown={position + 1 == pageNumber}
                />
              )}
            </View>
          )
        })}
      </ScrollView>
    </View>
  )
}

interface SmallPageProps {
  page: DocumentPage
  pageNumber: number
  renderPage: RenderPage | undefined
  hits: readonly DocumentHit[]
  hitCount: number
  label: string
  shown: boolean
  onPress: (pageNumber: number) => void
}

function SmallPage({
  page,
  pageNumber,
  renderPage,
  hits,
  hitCount,
  label,
  shown,
  onPress,
}: SmallPageProps) {
  const looks = useLooks(describeLooks)
  const { width, height } = fitSmallPage(page)

  function goToPage() {
    onPress(pageNumber)
  }

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      accessibilityState={{ selected: shown }}
      aria-current={shown && 'page'}
      onPress={goToPage}
      style={looks.press}
    >
      <View style={[looks.ring, shown && looks.shownRing]}>
        <PageSheet
          drawnPage={{ page, pageNumber, width, height, small: true }}
          hits={hits}
          renderPage={renderPage}
        />
        {hitCount > 0 && (
          <View style={looks.hitCount}>
            <Text style={looks.hitNumber}>{hitCount}</Text>
          </View>
        )}
      </View>
      <Text style={[looks.number, shown && looks.shownNumber]}>
        {pageNumber}
      </Text>
    </Pressable>
  )
}

const SMALL_WIDTH = 52
const TALLEST_SMALL_PAGE = 76
const NUMBER_ROOM = 18
const RING_ROOM = 6
const SLOT_GAP = 12
const LIST_PADDING = 8
const SPARE_PAGES = 3
const FIRST_ROOM = 360

function fitSmallPage(page: DocumentPage) {
  const scale = Math.min(
    SMALL_WIDTH / page.width,
    TALLEST_SMALL_PAGE / page.height,
  )

  return { width: page.width * scale, height: page.height * scale }
}

// Every slot is equally long, so the place of page 700 is known at once.
function readSlotLength(pages: readonly DocumentPage[], isVertical: boolean) {
  if (isVertical == false) {
    return SMALL_WIDTH + RING_ROOM + SLOT_GAP
  }

  const heights = pages.map(function readHeight(page) {
    return fitSmallPage(page).height
  })

  return Math.max(...heights, 0) + RING_ROOM + NUMBER_ROOM + SLOT_GAP
}

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    frame: {
      backgroundColor: design.background,
      borderColor: design.border,
    },
    column: {
      width: 92,
      borderEndWidth: 1,
    },
    strip: {
      borderTopWidth: 1,
    },
    list: {
      padding: LIST_PADDING,
    },
    slot: {
      alignItems: 'center',
      justifyContent: 'center',
    },
    press: {
      alignItems: 'center',
      gap: 2,
    },
    ring: {
      padding: RING_ROOM / 2,
      borderRadius: 4,
    },
    shownRing: {
      boxShadow: `0 0 0 2px ${design.primary}`,
    },
    hitCount: {
      position: 'absolute',
      top: -3,
      end: -5,
      minWidth: 18,
      height: 18,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 4,
      borderRadius: 9,
      backgroundColor: HIT_YELLOW,
    },
    hitNumber: {
      color: HIT_INK,
      fontSize: 10.5,
      fontWeight: '700',
      fontVariant: ['tabular-nums'],
    },
    number: {
      height: NUMBER_ROOM - 2,
      color: design.mutedForeground,
      fontSize: 11,
      lineHeight: NUMBER_ROOM - 2,
      fontVariant: ['tabular-nums'],
    },
    shownNumber: {
      color: design.foreground,
      fontWeight: '700',
    },
  })

  return looks
}

const HIT_YELLOW = '#ffd66b'
const HIT_INK = '#1c1917'

prepareLooks(describeLooks)
