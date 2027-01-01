import type { ComponentType, PropsWithChildren } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import {
  type GestureResponderEvent,
  StyleSheet,
  type ViewProps,
} from 'react-native'
import { beforeAll, describe, expect, test, vi } from 'vitest'
import { catalogueCardPictures } from '@/docs/catalogue/catalogue-card-pictures'
import { cataloguePlaygrounds } from '@/docs/catalogue/catalogue-playgrounds'

const drawnViews = vi.hoisted(function prepareList(): ViewProps[] {
  return []
})

// Android asks a view one time, when the finger comes to it, whether the page
// may still scroll. So every view of a control is kept here, to ask it too.
vi.mock('react-native', async function noteEveryView(readReactNative) {
  const reactNative = await readReactNative<typeof import('react-native')>()

  function NotedView(props: ViewProps) {
    drawnViews.push(props)

    return <reactNative.View {...props} />
  }

  function NotedAnimatedView(props: ViewProps) {
    drawnViews.push(props)

    return <reactNative.Animated.View {...props} />
  }

  return {
    ...reactNative,
    View: NotedView,
    Animated: { ...reactNative.Animated, View: NotedAnimatedView },
  }
})

vi.mock('@/docs/component-page/component-page', function replacePage() {
  return {
    ComponentPage: function ComponentPage({ children }: PropsWithChildren) {
      return children
    },
  }
})

const LOADING_MILLISECONDS = 120_000

// These pages show a slider, which a scrolling finger must pass over.
const PAGES_WITH_A_SLIDER = [
  '/components/breadcrumb',
  '/components/color-picker',
  '/components/compass-field',
  '/components/developing-photo',
  '/components/eclipse',
  '/components/flock',
  '/components/folded-paper',
  '/components/listener',
  '/components/mercury',
  '/components/one-line',
  '/components/sand-plate',
  '/components/slider',
  '/components/tilt-card',
  '/components/voice-orb',
]

// The page scrolls up and down, and a finger that moves sideways stays.
const WIDE_PICTURES = [
  ...PAGES_WITH_A_SLIDER,
  '/components/dot-globe',
  '/components/run-splits',
  '/components/flashcards',
  '/components/turning-medal',
  '/components/time-zone-ribbon',
  '/components/sun-path',
  '/components/tide-chart',
  '/components/image-comparison',
  '/components/story-viewer',
  '/components/audio-player',
  '/components/bill-splitter',
  '/components/camera-capture',
  '/components/feedback-screen',
  '/components/image-cropper',
  '/components/image-picker',
  '/components/mood-slider',
  '/components/price-range',
  '/components/price-tug',
  '/components/radio-tuner',
  '/components/rating',
  '/components/tape-measure',
  '/components/video-trimmer',
  '/components/voice-note',
]

// The page scrolls until the hold is long enough. Then the list takes the
// finger over, and keeps it.
const HELD_BEFORE_THE_DRAG = [
  '/components/kanban-board',
  '/components/event-calendar',
  '/components/project-timeline',
  '/components/sortable-grid',
  '/components/shredder',
  '/components/reorder-list',
  '/components/day-agenda',
  '/components/task-to-hour',
]

// A finger pulls a map or a small sticker up and down too. Only in a browser it
// scrolls the page, until a second finger comes or the first one has rested.
const MOVES_EVERY_WAY_ON_A_PHONE = [
  '/components/places-map',
  '/components/sticker-peel',
]

const PRESSED_OR_HELD_STILL = [
  '/components/confirm-slider',
  '/components/pill-pack',
  '/components/approval-card',
  '/components/ripple-code',
]

// They only take a finger that comes to their handle, or that already moved.
const TAKES_NO_FINGER_HERE = ['/components/mini-player', '/components/day-ring']

const controlsThatLetThePageScroll = [
  ...WIDE_PICTURES,
  ...HELD_BEFORE_THE_DRAG,
  ...PRESSED_OR_HELD_STILL,
  ...TAKES_NO_FINGER_HERE,
]

const hrefs = Object.keys(
  catalogueCardPictures,
) as (keyof typeof catalogueCardPictures)[]
const viewsOfPages = new Map<string, ViewProps[]>()

async function drawPage(href: (typeof hrefs)[number]) {
  const slug = href.replace('/components/', '')
  const { default: PageExamples }: { default: ComponentType } = await import(
    `../../app/(docs)/components/${slug}.tsx`
  )
  const Sample = catalogueCardPictures[href]

  drawnViews.length = 0

  renderToStaticMarkup(
    <>
      <PageExamples />
      <Sample />
      {cataloguePlaygrounds[href]?.start}
    </>,
  )

  return [...drawnViews]
}

function placeFinger(pageX: number, pageY: number) {
  const touch = {
    identifier: 0,
    locationX: pageX,
    locationY: pageY,
    pageX,
    pageY,
    timestamp: 1000,
  }
  const event = {
    currentTarget: null,
    nativeEvent: { ...touch, touches: [touch], changedTouches: [touch] },
    persist() {},
    preventDefault() {},
    stopPropagation() {},
    touchHistory: {
      indexOfSingleActiveTouch: 0,
      mostRecentTimeStamp: 1000,
      numberActiveTouches: 1,
      touchBank: [
        {
          touchActive: true,
          currentPageX: pageX,
          currentPageY: pageY,
          currentTimeStamp: 1000,
        },
      ],
    },
  }

  return event as unknown as GestureResponderEvent
}

function isDragged(view: ViewProps) {
  return view.onResponderMove != null
}

// Android only listens to true itself, and not to no answer at all.
function keepsFinger(view: ViewProps) {
  const answer: unknown = view.onResponderGrant?.(placeFinger(100, 100))

  return answer === true
}

// The page scrolls under a finger that moves up or down here, in a browser.
function letsTheBrowserScroll(view: ViewProps) {
  const look = StyleSheet.flatten(view.style) ?? {}

  return 'touchAction' in look && look.touchAction == 'pan-y'
}

// It doesn't wait until the finger has moved sideways.
function takesFingerAtOnce(view: ViewProps) {
  return view.onStartShouldSetResponder?.(placeFinger(100, 100)) == true
}

function refusesToGiveFingerBack(view: ViewProps) {
  return view.onResponderTerminationRequest?.(placeFinger(100, 100)) == false
}

beforeAll(async function drawEveryPage() {
  for (const href of hrefs) {
    viewsOfPages.set(href, await drawPage(href))
  }
}, LOADING_MILLISECONDS)

// A new control is asked by itself, because every control has a page.
describe('a finger on a control in a scrolling page on Android', function describeFinger() {
  test('stays with every control you drag, except with the named ones', function staysWithControl() {
    const scrollingControls = hrefs.filter(function letsPageScroll(href) {
      const draggedViews = viewsOfPages.get(href)?.filter(isDragged) ?? []

      return draggedViews.every(keepsFinger) == false
    })

    expect(scrollingControls.sort()).toEqual(
      controlsThatLetThePageScroll.sort(),
    )
  })

  test('scrolls the page wherever a browser scrolls it too', function scrollsAsInABrowser() {
    const contradictingControls = hrefs.filter(
      function keepsWhatItGivesAway(href) {
        const wideViews = viewsOfPages
          .get(href)
          ?.filter(isDragged)
          .filter(takesFingerAtOnce)
          .filter(letsTheBrowserScroll)

        return wideViews?.some(keepsFinger)
      },
    )

    expect(contradictingControls).toEqual(MOVES_EVERY_WAY_ON_A_PHONE)
  })

  test.each([...WIDE_PICTURES, ...HELD_BEFORE_THE_DRAG])(
    '%s has a frame that keeps the finger once it is dragged',
    function keepsDraggedFinger(href) {
      const views = viewsOfPages.get(href) ?? []
      const framesThatRefuse = views
        .filter(refusesToGiveFingerBack)
        .filter(function takesFingerLater(view) {
          return view.onStartShouldSetResponder == null
        })

      expect(framesThatRefuse.length).toBeGreaterThan(0)
      expect(framesThatRefuse.every(keepsFinger)).toBe(true)
    },
  )

  test.each(WIDE_PICTURES)(
    '%s keeps a finger that moves sideways, and no other',
    function keepsSidewaysFinger(href) {
      const draggedViews = viewsOfPages.get(href)?.filter(isDragged) ?? []

      for (const view of draggedViews) {
        view.onResponderGrant?.(placeFinger(100, 100))
      }

      const frames = draggedViews.filter(function takesOver(view) {
        return view.onMoveShouldSetResponderCapture != null
      })

      const framesAfterMoveDown = frames.filter(function takesFinger(view) {
        return view.onMoveShouldSetResponderCapture?.(placeFinger(104, 130))
      })
      const framesAfterSlantedMove = frames.filter(function takesFinger(view) {
        return view.onMoveShouldSetResponderCapture?.(placeFinger(130, 120))
      })

      expect(framesAfterMoveDown).toEqual([])
      expect(framesAfterSlantedMove.length).toBeGreaterThan(0)
      expect(framesAfterSlantedMove.every(keepsFinger)).toBe(true)
    },
  )
})
