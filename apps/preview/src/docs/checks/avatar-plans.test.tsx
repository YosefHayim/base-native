import { createElement, type ReactNode } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { Platform, type ViewProps } from 'react-native'
import { Avatar, AvatarGroup } from 'touchmade/avatar'
import { createDesign } from 'touchmade/design'
import { DesignProvider } from 'touchmade/design-provider'
import { DirectionProvider } from 'touchmade/direction'
import { createLanguage } from 'touchmade/language'
import { MessageList } from 'touchmade/message-list'
import { PictureButton } from 'touchmade/picture-button'
import { eclipsePlans } from 'touchmade/plan-eclipse'
import { ProfileTop } from 'touchmade/profile-top'
import { UnlockScreen } from 'touchmade/unlock-screen'
import { ItemPiece } from 'touchmade-source/kit/pieces/item'
import { afterEach, describe, expect, test, vi } from 'vitest'

// React Native Web leaves accessible out of the page, so it is written down here.
vi.mock('react-native', async function keepAccessible(importReactNative) {
  const { createContext, useContext } = await import('react')
  const reactNative = await importReactNative<typeof import('react-native')>()
  const HiddenFromReader = createContext(false)

  function View({ accessible, ...props }: ViewProps) {
    const isInHiddenPart = useContext(HiddenFromReader)
    const isHidden = isInHiddenPart || props['aria-hidden'] == true
    const isStop = accessible == true && isHidden == false
    const shownProps = { ...props, dataSet: { accessible: String(isStop) } }

    return (
      <HiddenFromReader value={isHidden}>
        {createElement(reactNative.View, shownProps)}
      </HiddenFromReader>
    )
  }

  return { ...reactNative, View }
})

// Writes every shape into a page, so a test can read what was drawn.
vi.mock('react-native-svg', function writeShapes() {
  interface ShapeProps {
    children?: ReactNode
  }

  function writeAs(tag: string) {
    return function Shape({ children, ...settings }: ShapeProps) {
      return createElement(tag, settings, children)
    }
  }

  return {
    default: writeAs('svg'),
    Circle: writeAs('circle'),
    ClipPath: writeAs('clipPath'),
    Defs: writeAs('defs'),
    Ellipse: writeAs('ellipse'),
    G: writeAs('g'),
    Line: writeAs('line'),
    LinearGradient: writeAs('linearGradient'),
    Path: writeAs('path'),
    Polygon: writeAs('polygon'),
    RadialGradient: writeAs('radialGradient'),
    Rect: writeAs('rect'),
    Stop: writeAs('stop'),
    Text: writeAs('text'),
    TextPath: writeAs('textPath'),
  }
})

const STOP_FOR_VOICE_OVER = 'data-accessible="true"'
const WARNING_SIGN = 'M12 2.5L22.6 21H1.4Z'
const WHITE_WORD = '<text fill="#ffffff"'

function countStops(children: ReactNode) {
  const page = renderToStaticMarkup(children)

  return page.split(STOP_FOR_VOICE_OVER).length - 1
}

const maya = { name: 'Maya Cohen' }

function doNothing() {}

async function unlock() {}

const emptyConversation = (
  <MessageList messages={[]} person={maya} onAnswer={doNothing} />
)

const unlockScreen = <UnlockScreen kind="pin" person={maya} onUnlock={unlock} />

const profileTop = <ProfileTop person={maya} />

const editedPicture = <PictureButton name="Maya Cohen" />

afterEach(function putTheWebBack() {
  vi.restoreAllMocks()
})

describe('a screen reader on an iPhone', function onIPhone() {
  test('stops once at an avatar and hears the plan', function hearsPlan() {
    vi.spyOn(Platform, 'OS', 'get').mockReturnValue('ios')

    const avatar = <Avatar name="Maya Cohen" plan="Pro" />

    expect(countStops(avatar)).toBe(1)
    expect(renderToStaticMarkup(avatar)).toContain('Maya Cohen, Pro')
  })

  test('stops once at each person of a group', function hearsGroup() {
    vi.spyOn(Platform, 'OS', 'get').mockReturnValue('ios')

    const group = (
      <AvatarGroup>
        <Avatar name="Maya Cohen" plan="Pro" />
        <Avatar name="Omar Haddad" />
      </AvatarGroup>
    )

    expect(countStops(group)).toBe(2)
  })

  test.each([
    ['a conversation without messages', emptyConversation],
    ['the unlock screen', unlockScreen],
    ['the top of a profile', profileTop],
    ['a profile that is edited', editedPicture],
    ['a row with a message', <ItemPiece key="row" />],
  ])('hears a name once in %s', function hearsNameOnce(_place, screen) {
    vi.spyOn(Platform, 'OS', 'get').mockReturnValue('ios')

    const page = renderToStaticMarkup(screen)

    expect(page).toContain('aria-label="Maya Cohen"')
    expect(countStops(screen)).toBe(0)
  })
})

test('an avatar in a row that can be pressed is no stop of its own on Android', function staysInItsRow() {
  vi.spyOn(Platform, 'OS', 'get').mockReturnValue('android')

  expect(countStops(<Avatar name="Maya Cohen" plan="Pro" />)).toBe(0)
})

interface OwnUnpaidPicture {
  unpaid: string
}

function drawOwnUnpaidPicture({ unpaid }: OwnUnpaidPicture) {
  const language = createLanguage({ words: { avatar: { unpaid } } })

  return renderToStaticMarkup(
    <DesignProvider language={language}>
      <Avatar
        name="Maya Cohen"
        ownPicture
        plan="Pro"
        planLook={eclipsePlans}
        planState="paymentFailed"
        size="xl"
      />
    </DesignProvider>,
  )
}

describe('a failed payment on a large eclipse', function onLargeEclipse() {
  test('is written when the word can stand on the curve', function writesWord() {
    const page = drawOwnUnpaidPicture({ unpaid: 'Unpaid' })

    expect(page).toContain('UNPAID')
    expect(page).not.toContain(WARNING_SIGN)
  })

  test.each(['לא שולם', 'غير مدفوع'])(
    'has the warning sign in place of "%s"',
    function showsSign(unpaid) {
      expect(drawOwnUnpaidPicture({ unpaid })).toContain(WARNING_SIGN)
    },
  )
})

function drawEclipseIn(color: string) {
  const design = createDesign({
    plans: { look: eclipsePlans, names: ['Pro'], colors: { Pro: color } },
  })

  return renderToStaticMarkup(
    <DesignProvider design={design}>
      <Avatar name="Maya Cohen" plan="Pro" size="xl" />
    </DesignProvider>,
  )
}

test('the plan on an eclipse is dark on a light color of the app', function readsOnLightColor() {
  expect(drawEclipseIn('#1c2f86')).toContain(WHITE_WORD)
  expect(drawEclipseIn('#fde047')).not.toContain(WHITE_WORD)
})

test('a small eclipse stands in its place in the first drawing, also right to left on a phone', function standsInPlace() {
  vi.spyOn(Platform, 'OS', 'get').mockReturnValue('ios')

  const avatar = <Avatar name="Maya Cohen" plan="Pro" planLook={eclipsePlans} />
  const leftToRight = renderToStaticMarkup(avatar)
  const rightToLeft = renderToStaticMarkup(
    <DirectionProvider direction="rtl" entrance="none">
      {avatar}
    </DirectionProvider>,
  )

  expect(leftToRight).toContain('translateX(3.')
  expect(rightToLeft).toContain('translateX(-3.')
})
