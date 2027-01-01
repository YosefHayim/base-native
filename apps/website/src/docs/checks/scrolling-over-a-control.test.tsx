import type { ReactElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import {
  type GestureResponderEvent,
  Platform,
  View,
  type ViewProps,
} from 'react-native'
import { useSidewaysDrag } from 'touchmade/parts/use-sideways-drag'
import { RatingStars } from 'touchmade/rating-stars'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

const drawnViews = vi.hoisted(function prepareList(): ViewProps[] {
  return []
})

vi.mock('react-native', async function noteEveryView(readReactNative) {
  const reactNative = await readReactNative<typeof import('react-native')>()

  function NotedView(props: ViewProps) {
    drawnViews.push(props)

    return <reactNative.View {...props} />
  }

  return { ...reactNative, View: NotedView }
})

const heard: string[] = []

function WidePicture() {
  const { pictureTouches, frameTouches } = useSidewaysDrag({
    canStart: function alwaysStarts() {
      return true
    },
    onStart: function noteStart() {
      heard.push('start')
    },
    onMove: function noteMove() {
      heard.push('move')
    },
    onEnd: function noteEnd() {
      heard.push('end')
    },
    onLose: function noteLoss() {
      heard.push('lose')
    },
  })

  return (
    <View {...frameTouches}>
      <View {...pictureTouches} />
    </View>
  )
}

beforeEach(function forgetViews() {
  drawnViews.length = 0
  heard.length = 0
})

afterEach(function goBackToTheBrowser() {
  vi.restoreAllMocks()
})

function placeFinger(across: number, down: number) {
  const nativeEvent = {
    locationX: across,
    locationY: down,
    pageX: across,
    pageY: down,
    timestamp: 1000,
  }

  return { nativeEvent } as unknown as GestureResponderEvent
}

function drawTouchedViews(control: ReactElement) {
  renderToStaticMarkup(control)

  const frame = drawnViews.find(function takesOver(view) {
    return view.onMoveShouldSetResponderCapture != null
  })
  const picture = drawnViews.find(function takesPresses(view) {
    return view.onStartShouldSetResponder != null
  })

  if (frame == null || picture == null) {
    throw new Error('Nothing here takes a finger.')
  }

  return { frame, picture }
}

function pressAt(picture: ViewProps, across: number) {
  picture.onResponderGrant?.(placeFinger(across, 20))
  picture.onResponderRelease?.(placeFinger(across, 20))
}

// The page may not take the finger, for example when it is already at its end.
function swipeDownAt(picture: ViewProps, across: number) {
  picture.onResponderGrant?.(placeFinger(across, 20))
  picture.onResponderMove?.(placeFinger(across + 3, 60))
  picture.onResponderMove?.(placeFinger(across + 3, 120))
  picture.onResponderRelease?.(placeFinger(across + 3, 120))
}

function mayTakeFingerFrom(view: ViewProps) {
  return view.onResponderTerminationRequest?.(placeFinger(100, 20))
}

const FIFTH_STAR = 88
const THIRD_STAR = 48

describe('a finger that scrolls the page from the stars', function describeStars() {
  test('changes no rating and clears none', function leavesRating() {
    const changeRating = vi.fn()
    const { picture: stars } = drawTouchedViews(
      <RatingStars onValueChange={changeRating} value={3} />,
    )

    swipeDownAt(stars, FIFTH_STAR)
    swipeDownAt(stars, THIRD_STAR)

    expect(changeRating).not.toHaveBeenCalled()
  })

  test('is not a press: a press rates, and the same one again clears', function ratesByPress() {
    const changeRating = vi.fn()
    const { picture: stars } = drawTouchedViews(
      <RatingStars onValueChange={changeRating} value={3} />,
    )

    pressAt(stars, FIFTH_STAR)
    pressAt(stars, THIRD_STAR)

    expect(changeRating.mock.calls).toEqual([[5], [0]])
  })
})

describe('a wide picture that is pulled sideways', function describePicture() {
  test('hears nothing of a finger that moves up or down', function staysStill() {
    const { picture } = drawTouchedViews(<WidePicture />)

    swipeDownAt(picture, 40)

    expect(heard).toEqual(['start', 'lose'])
  })

  test('hears a press', function hearsPress() {
    const { picture } = drawTouchedViews(<WidePicture />)

    pressAt(picture, 40)

    expect(heard).toEqual(['start', 'end'])
  })

  test('keeps the press of a mouse while text is selected in a browser', function keepsMouse() {
    const { frame, picture } = drawTouchedViews(<WidePicture />)

    picture.onResponderGrant?.(placeFinger(100, 20))

    expect(mayTakeFingerFrom(picture)).toBe(false)

    frame.onMoveShouldSetResponderCapture?.(placeFinger(120, 20))

    expect(mayTakeFingerFrom(picture)).toBe(true)
    expect(mayTakeFingerFrom(frame)).toBe(false)
  })

  test('gives the finger to the page on a phone until it moves sideways', function letsPhoneScroll() {
    vi.spyOn(Platform, 'OS', 'get').mockReturnValue('android')
    const { frame, picture } = drawTouchedViews(<WidePicture />)

    picture.onResponderGrant?.(placeFinger(100, 20))

    expect(mayTakeFingerFrom(picture)).toBe(true)
    expect(mayTakeFingerFrom(frame)).toBe(false)
  })
})
