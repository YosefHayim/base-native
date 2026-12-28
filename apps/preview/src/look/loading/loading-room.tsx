import { Link, useLocalSearchParams } from 'expo-router'
import {
  useEffect,
  useEffectEvent,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react'
import { ScrollView, StyleSheet, Text, View } from 'react-native'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'

import { docsColors } from '@/docs/docs-colors'
import { DocsTopBar } from '@/docs/docs-top-bar'
import type { Playground } from '@/docs/playground-section/playground'
import { SCROLLER_ID } from '@/docs/section-glide'
import { savePhoneChoice } from '@/docs/stage/phone-choice'
import { Stage } from '@/docs/stage/stage'
import { WindowBox } from '@/docs/window-box'
import {
  narrowestWindowWithList,
  narrowestWindowWithRow,
} from '@/docs/window-widths'

import { listedPieces } from '../list/list-groups'
import { listRules } from '../list/list-rules'
import { SignList } from '../list/sign-list'
import type { SignName } from '../list/signs'
import { componentWords } from './component-words'
import { LoadingControls } from './loading-controls'
import { LoadingPageContext, LoadingPhone } from './loading-phone'
import { loadingRules } from './loading-rules'
import {
  isListedName,
  isLoadingSpeed,
  isLoadingWay,
  type LoadingRoomMessage,
  type LoadingWay,
  loadingWays,
  type RoomListensMessage,
} from './loading-ways'
import { readTitledName } from './page-load'
import {
  forgetLoadedPages,
  type LoadingSpeed,
  loadPage,
  preparePage,
} from './slow-pages'
import { useListLinks } from './use-list-links'
import { usePageLoad } from './use-page-load'

const FIRST_COMPONENT = 'switch'

// The stage draws its phones for whole screens. Here each phone is one.
const phonesOnly: Playground = {
  control: LoadingPhone,
  apiRows: [],
  importsByPath: { '@/look/loading/loading-phone': { LoadingPhone } },
  start: <LoadingPhone />,
  isScreen: true,
}

// The real page of a component, with the wait for the next one in one way.
export function LoadingRoom() {
  const { way, component, speed } = useLocalSearchParams()
  const page: RoomPageProps = {
    firstName: FIRST_COMPONENT,
    firstSpeed: 'slow',
    way: 'sign',
  }

  if (isListedName(component)) {
    page.firstName = component
  }

  if (isLoadingSpeed(speed)) {
    page.firstSpeed = speed
  }

  if (isLoadingWay(way)) {
    page.way = way
  }

  return <RoomPage key={page.way} {...page} />
}

interface RoomPageProps {
  firstName: SignName
  firstSpeed: LoadingSpeed
  way: LoadingWay
}

function RoomPage({ firstName, firstSpeed, way }: RoomPageProps) {
  const listPlace = useRef<HTMLDivElement>(null)
  const [speed, setSpeed] = useState(firstSpeed)
  const standsAlone = useSyncExternalStore(
    followNothing,
    readStandsAlone,
    readStandsAloneOnServer,
  )
  const { load, askForPage } = usePageLoad({ firstName, speed, way })

  const { askedName, moment } = load
  const titledName = readTitledName(load)
  const title = readLabel(titledName)

  useEffect(function showBothPhones() {
    savePhoneChoice('both')
  }, [])

  function openPage(name: SignName) {
    loadPage(name, speed)
    askForPage(name)
  }

  function loadAgain() {
    forgetLoadedPages()
    openPage(askedName)
  }

  function openNext() {
    forgetLoadedPages()
    openPage(readNextName(askedName))
  }

  function changeSpeed(nextSpeed: LoadingSpeed) {
    forgetLoadedPages()
    setSpeed(nextSpeed)
  }

  useListLinks(listPlace, {
    onOpen: openPage,
    onRest: function startEarly(name) {
      preparePage(name, speed)
    },
  })

  const followComparison = useEffectEvent(function followComparison(
    message: LoadingRoomMessage,
  ) {
    forgetLoadedPages()
    setSpeed(message.speed)
    loadPage(message.name, message.speed)
    askForPage(message.name)
  })

  const sayThatRoomListens = useEffectEvent(function sayThatRoomListens() {
    const message: RoomListensMessage = {
      kind: 'room-listens',
      name: askedName,
      speed,
    }

    if (window.parent != window) {
      window.parent.postMessage(message, window.location.origin)
    }
  })

  useEffect(function listenToComparison() {
    function hear(event: MessageEvent<LoadingRoomMessage>) {
      const isOurs = event.origin == window.location.origin

      if (isOurs && event.data.kind == 'load-page') {
        followComparison(event.data)
      }
    }

    window.addEventListener('message', hear)
    sayThatRoomListens()

    return function stopListening() {
      window.removeEventListener('message', hear)
    }
  }, [])

  return (
    <LoadingPageContext value={{ load, way }}>
      <style>{listRules + loadingRules}</style>

      <View style={looks.page}>
        <DocsTopBar
          isFloating={false}
          isMenuOpen={false}
          onMenuToggle={openNext}
        />

        <View style={looks.belowTopBar}>
          <ScrollView
            contentContainerStyle={looks.column}
            id={SCROLLER_ID}
            role="main"
            style={looks.scroller}
          >
            <Stage
              key={way}
              codeSample=""
              description={componentWords[titledName]}
              installCommand={`npx touchmade add ${titledName}`}
              isSettingsOpen={false}
              path={`/components/${titledName}`}
              playground={phonesOnly}
              showcase={<LoadingPhone />}
              title={title}
              onSettingsToggle={loadAgain}
            />
          </ScrollView>

          <WindowBox
            id="loading-list"
            style={looks.list}
            windowLooks={listLooks}
          >
            <SignList currentName={askedName} ref={listPlace} />
          </WindowBox>

          {moment == 'lost' && (
            <WindowBox
              id="loading-lost"
              style={looks.lostPlace}
              windowLooks={lostPlaceLooks}
            >
              <View role="alert" style={looks.lost}>
                <Text style={looks.lostWords}>
                  {`${title} didn't load. Is there a connection?`}
                </Text>
                <Button label="Try again" size="sm" onPress={loadAgain} />
              </View>
            </WindowBox>
          )}
        </View>

        <Text role="status" style={looks.spokenWords}>
          {moment == 'looking' && `Loading ${title}`}
        </Text>

        {standsAlone && (
          <View style={looks.controls}>
            <LoadingControls
              speed={speed}
              onAgain={loadAgain}
              onNext={openNext}
              onSpeedChange={changeSpeed}
            >
              <Link href="/look/loading">
                <Text style={looks.backLink}>
                  {`${readWayTitle(way)}. See all three`}
                </Text>
              </Link>
            </LoadingControls>
          </View>
        )}
      </View>
    </LoadingPageContext>
  )
}

// A page never moves into another one or out of it.
function followNothing() {
  return function stopFollowing() {}
}

function readStandsAlone() {
  return window.parent == window
}

function readStandsAloneOnServer() {
  return false
}

function readLabel(name: SignName) {
  const listedPiece = listedPieces.find(function hasName(piece) {
    return piece.name == name
  })

  return listedPiece?.label ?? name
}

export function readNextName(name: SignName): SignName {
  const place = listedPieces.findIndex(function hasName(piece) {
    return piece.name == name
  })

  return listedPieces[place + 1]?.name ?? 'button'
}

function readWayTitle(way: LoadingWay) {
  const shownWay = loadingWays.find(function isShown(loadingWay) {
    return loadingWay.way == way
  })

  return shownWay?.title
}

const listLooks = [
  { below: narrowestWindowWithList, look: { display: 'none' } },
] as const

// In the middle of the phones, which stand beside the list.
const lostPlaceLooks = [
  { below: narrowestWindowWithList, look: { insetInlineStart: 16 } },
  // The bar below the phones has two rows there.
  { below: narrowestWindowWithRow, look: { bottom: 136 } },
] as const

const looks = StyleSheet.create({
  page: {
    flex: 1,
    overflow: 'hidden',
    backgroundColor: design.background,
  },
  belowTopBar: {
    flex: 1,
    minHeight: 0,
  },
  scroller: {
    flex: 1,
  },
  column: {
    width: '100%',
    flexGrow: 1,
  },
  list: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    start: 0,
    width: 264,
    pointerEvents: 'box-none',
  },
  lostPlace: {
    position: 'absolute',
    bottom: 88,
    insetInlineStart: 290,
    insetInlineEnd: 16,
    alignItems: 'center',
    pointerEvents: 'box-none',
  },
  lost: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 14,
    paddingVertical: 10,
    paddingStart: 20,
    paddingEnd: 10,
    borderWidth: 1,
    borderColor: docsColors.hairline,
    borderRadius: 18,
    borderCurve: 'continuous',
    backgroundColor: docsColors.surface,
    boxShadow: docsColors.sheetShadow,
  },
  lostWords: {
    color: design.foreground,
    fontSize: 14,
    lineHeight: 20,
  },
  spokenWords: {
    position: 'absolute',
    width: 1,
    height: 1,
    overflow: 'hidden',
    opacity: 0,
  },
  controls: {
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderTopWidth: 1,
    borderColor: docsColors.hairline,
    backgroundColor: docsColors.surface,
  },
  backLink: {
    paddingVertical: 8,
    color: docsColors.accent,
    fontSize: 13,
    fontWeight: '600',
  },
})
