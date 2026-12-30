import {
  type ComponentRef,
  useEffect,
  useEffectEvent,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import {
  Animated,
  Easing,
  type KeyDownEvent,
  type LayoutChangeEvent,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  ScrollView,
  type ScrollViewInstance,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import { Button } from '../buttons/button'
import type { Design } from '../design/design'
import { prepareStyles, useStyles } from '../design/design-provider'
import type { SomeWords } from '../design/language'
import { keepBetween } from '../device/keep-between'
import { canUseNativeDriver } from '../device/native-driver'
import { Spinner } from '../feedback/spinner'
import { useAnimatedValue } from '../hooks/use-animated-value'
import { useOwnValue } from '../hooks/use-own-value'
import { useFadeScale, useReducedMotion } from '../hooks/use-reduced-motion'
import { useWords } from '../hooks/use-words'
import { readFingerOnScreen } from '../lists-and-tables/reorder-list-page'
import { Text } from '../words-and-labels/text'
import {
  FootBar,
  SearchRow,
  TitleBar,
  ViewerButton,
} from './document-viewer-bars'
import { PageSheet, type RenderPage } from './document-viewer-page'
import { useKeepsPageSize, usePinch } from './document-viewer-pinch'
import { DocumentRail } from './document-viewer-rail'
import {
  type DeskPoint,
  type DocumentHit,
  type DocumentPage,
  keepWordsInPlace,
  LEAST_SIDE_ROOM,
  LEAST_ZOOM,
  layOutPages,
  limitPage,
  limitZoom,
  PAGE_GAP,
  pickFirstHit,
  pickPagesToDraw,
  readOffset,
  readShownPage,
  stepHit,
  stepZoom,
} from './document-viewer-rules'
import { SmallPages } from './document-viewer-small-pages'
import {
  type DocumentViewerWords,
  englishDocumentViewerWords,
} from './document-viewer-words'
import { useWheel, type WheelTurn } from './image-cropper-wheel'

export type { DrawnPage, RenderPage } from './document-viewer-page'
export type { DocumentHit, DocumentPage } from './document-viewer-rules'
export type { DocumentViewerWords } from './document-viewer-words'

interface DocumentViewerProps {
  title: string
  description?: string
  pages: readonly DocumentPage[]
  // Draws one page at the given size, for example with a PDF package.
  renderPage?: RenderPage
  page?: number
  defaultPage?: number
  onPageChange?: (pageNumber: number) => void
  // At 1 the widest page fills the width.
  zoom?: number
  defaultZoom?: number
  onZoomChange?: (zoom: number) => void
  maxZoom?: number
  defaultSmallPages?: boolean
  search?: string
  defaultSearch?: string
  onSearchChange?: (search: string) => void
  // What the app found for the search, in reading order.
  hits?: readonly DocumentHit[]
  searching?: boolean
  status?: 'ready' | 'loading' | 'failed'
  onRetry?: () => void
  words?: SomeWords<DocumentViewerWords>
  style?: StyleProp<ViewStyle>
}

interface DeskSize {
  width: number
  height: number
}

// Where the document must stand after its size has changed, and how large it
// looked just before.
interface Stand {
  offset: DeskPoint
  startScale: number
  zoom: number
}

interface ZoomStep {
  zoom: number
  width: number
  focus: DeskPoint
}

const NO_HITS: readonly DocumentHit[] = []

export function DocumentViewer({
  title,
  description,
  pages,
  renderPage,
  page,
  defaultPage = 1,
  onPageChange,
  zoom: passedZoom,
  defaultZoom = 1,
  onZoomChange,
  maxZoom = 4,
  defaultSmallPages = false,
  search: passedSearch,
  defaultSearch = '',
  onSearchChange,
  hits = NO_HITS,
  searching = false,
  status = 'ready',
  onRetry,
  words: passedWords,
  style,
}: DocumentViewerProps) {
  const styles = useStyles(createStyles)
  const isMotionReduced = useReducedMotion()
  // Pages stretched too far also glide back with less motion, so never 0.
  const settleScale = useFadeScale()
  const words = useWords(
    'documentViewer',
    englishDocumentViewerWords,
    passedWords,
  )

  const deskRef = useRef<ComponentRef<typeof View>>(null)
  const downRef = useRef<ScrollViewInstance | null>(null)
  const acrossRef = useRef<ScrollViewInstance | null>(null)
  const offset = useRef<DeskPoint>({ across: 0, down: 0 })
  const waitingOffset = useRef<DeskPoint | null>(null)
  const deskCorner = useRef<DeskPoint>({ across: 0, down: 0 })
  const stretchedBy = useRef(1)
  const stretchFocus = useRef<DeskPoint>({ across: 0, down: 0 })
  const wheelTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const progress = useAnimatedValue(0)
  const scale = useAnimatedValue(1)
  const [stand, setStand] = useState<Stand | null>(null)
  const [frameWidth, setFrameWidth] = useState(FIRST_DESK.width)
  const [desk, setDesk] = useState<DeskSize>(FIRST_DESK)
  const [hasMeasured, setHasMeasured] = useState(false)
  const [origin, setOrigin] = useState<DeskPoint>({ across: 0, down: 0 })
  const [windowTop, setWindowTop] = useState(0)
  // The page somebody has scrolled to. Until then it is the asked one.
  const [readPage, setReadPage] = useState<number | null>(null)
  const [isOpened, setIsOpened] = useState(false)
  const [currentZoom, setCurrentZoom] = useOwnValue(
    passedZoom,
    defaultZoom,
    onZoomChange,
  )
  const [search, setSearch] = useOwnValue(
    passedSearch,
    defaultSearch,
    onSearchChange,
  )
  const [hasSmallPages, setHasSmallPages] = useState(defaultSmallPages)
  const [isSearchOpen, setIsSearchOpen] = useState(
    (passedSearch ?? defaultSearch) != '',
  )
  const [wasPressedOpen, setWasPressedOpen] = useState(false)
  const [searchStart, setSearchStart] = useState(page ?? defaultPage)
  const [chosenHitId, setChosenHitId] = useState<string | null>(null)
  const [isFlying, setIsFlying] = useState(false)

  const zoom = limitZoom(currentZoom, maxZoom)
  const fitWidth = readFitWidth(desk.width)
  const layout = useMemo(
    function layOut() {
      return layOutPages({ pages, width: fitWidth, zoom })
    },
    [fitWidth, pages, zoom],
  )

  const askedPage = page ?? defaultPage
  const shownPage = limitPage(readPage ?? askedPage, pages.length)
  const isReady = status == 'ready'
  const canOpen = isReady && hasMeasured && pages.length > 0

  // The pages may come long after the first picture. They are put at the asked
  // page while drawing, so nobody sees the first page before it.
  if (canOpen && isOpened == false) {
    const down = readPageTop(layout, shownPage)

    setIsOpened(true)
    setReadPage(shownPage)
    setStand({ offset: { across: 0, down }, startScale: 1, zoom })
    setWindowTop(down)
  }

  // Loaded again, it opens where somebody was, or where the app wants it.
  if (canOpen == false && isOpened) {
    setIsOpened(false)

    if (page != null) {
      setReadPage(null)
    }
  }

  // The zoom at which the pages were last put in their place.
  const placedZoom = useRef(zoom)
  const contentWidth = Math.max(layout.width + LEAST_SIDE_ROOM * 2, desk.width)
  const deskMiddle = { across: desk.width / 2, down: desk.height / 2 }
  let drawnTop = windowTop

  if (isOpened == false) {
    drawnTop = readPageTop(layout, shownPage)
  }

  const drawnRange = pickPagesToDraw(layout, {
    offset: drawnTop,
    height: desk.height,
  })
  const drawnPages = layout.pages.slice(drawnRange.first - 1, drawnRange.last)
  const isWide = frameWidth >= WIDE_FRAME
  const shownHits = pickShownHits(hits, isSearchOpen)
  const chosenHit = shownHits.find(function isChosen(hit) {
    return hit.id == chosenHitId
  })
  // Every typed letter finds other hits. The search starts from the page on
  // which it was opened, or it would run away while somebody types.
  const shownHit = chosenHit ?? pickFirstHit(shownHits, searchStart)
  const shownHitId = shownHit?.id
  const hitPosition = shownHits.findIndex(function isShown(hit) {
    return hit.id == shownHitId
  })

  function measureFrame(event: LayoutChangeEvent) {
    setFrameWidth(event.nativeEvent.layout.width)
  }

  function measureDesk(event: LayoutChangeEvent) {
    const { width, height } = event.nativeEvent.layout

    if (hasMeasured && width == desk.width && height == desk.height) {
      return
    }

    // Another height, such as under the search field, moves no page.
    if (isOpened && width != desk.width) {
      prepareStand({
        zoom,
        width: readFitWidth(width),
        focus: { across: width / 2, down: 0 },
      })
    }

    setHasMeasured(true)
    setDesk({ width, height })
  }

  // The words under the finger, or in the middle, stay where they are.
  function prepareStand({ zoom: nextZoom, width, focus }: ZoomStep) {
    const nextLayout = layOutPages({ pages, width, zoom: nextZoom })
    const nextOffset = keepWordsInPlace({
      layout,
      nextLayout,
      offset: offset.current,
      focus,
      windowWidth: desk.width,
    })

    setStand({
      zoom: nextZoom,
      offset: nextOffset,
      startScale: (stretchedBy.current * layout.width) / nextLayout.width,
    })
    setWindowTop(nextOffset.down)
    setOrigin({
      across: nextOffset.across + focus.across,
      down: nextOffset.down + focus.down,
    })
  }

  function showProgress(down: number) {
    const hiddenHeight = Math.max(layout.height - desk.height, 1)

    progress.setValue(Math.min(Math.max(down / hiddenHeight, 0), 1))
  }

  const takeStand = useEffectEvent(function takeStand(nextStand: Stand) {
    const { across, down } = nextStand.offset

    placedZoom.current = nextStand.zoom
    offset.current = nextStand.offset
    waitingOffset.current = nextStand.offset
    downRef.current?.scrollTo({ y: down, animated: false })
    acrossRef.current?.scrollTo({ x: across, animated: false })
    showProgress(down)
    stretchedBy.current = 1

    if (isMotionReduced || nextStand.startScale == 1) {
      scale.setValue(1)
      return
    }

    scale.setValue(nextStand.startScale)
    settle(scale, settleScale)
  })

  useLayoutEffect(
    function followStand() {
      if (stand != null) {
        takeStand(stand)
      }
    },
    [stand],
  )

  const followGivenZoom = useEffectEvent(function followGivenZoom() {
    if (isOpened == false || placedZoom.current == zoom) {
      return
    }

    const nextOffset = keepWordsInPlace({
      layout: layOutPages({ pages, width: fitWidth, zoom: placedZoom.current }),
      nextLayout: layout,
      offset: offset.current,
      focus: deskMiddle,
      windowWidth: desk.width,
    })

    placedZoom.current = zoom
    offset.current = nextOffset
    waitingOffset.current = nextOffset
    downRef.current?.scrollTo({ y: nextOffset.down, animated: false })
    acrossRef.current?.scrollTo({ x: nextOffset.across, animated: false })
  })

  // The app may set another zoom itself, or keep the old one after a pinch.
  useLayoutEffect(
    function standAtGivenZoom() {
      if (zoom != placedZoom.current || stand != null) {
        followGivenZoom()
      }
    },
    [stand, zoom],
  )

  // A phone knows the new height a moment later and scrolls again then.
  function standAgain() {
    if (waitingOffset.current == null) {
      return
    }

    const { across, down } = waitingOffset.current

    waitingOffset.current = null
    downRef.current?.scrollTo({ y: down, animated: false })
    acrossRef.current?.scrollTo({ x: across, animated: false })
  }

  function changeZoom(nextZoom: number, focus: DeskPoint) {
    const allowedZoom = limitZoom(nextZoom, maxZoom)

    if (allowedZoom == zoom) {
      stretchedBy.current = 1
      settle(scale, settleScale)
      return
    }

    // Before it has opened there is no reading place to keep.
    if (isOpened) {
      prepareStand({ zoom: allowedZoom, width: fitWidth, focus })
    }

    setCurrentZoom(allowedZoom)
  }

  function zoomIn() {
    changeZoom(stepZoom(zoom, 'in'), deskMiddle)
  }

  function zoomOut() {
    changeZoom(stepZoom(zoom, 'out'), deskMiddle)
  }

  function zoomBack() {
    changeZoom(1, deskMiddle)
  }

  // The pages are only stretched while two fingers move. The app draws them
  // sharp once, when the fingers are gone.
  function stretch(growth: number, focus: DeskPoint) {
    if (isOpened == false) {
      return
    }

    if (stretchedBy.current == 1) {
      setOrigin({
        across: offset.current.across + focus.across,
        down: offset.current.down + focus.down,
      })
    }

    const least = (LEAST_ZOOM / zoom) * 0.85
    const most = (maxZoom / zoom) * 1.15

    stretchedBy.current = Math.min(Math.max(growth, least), most)
    stretchFocus.current = focus
    scale.setValue(stretchedBy.current)
  }

  function finishStretch() {
    changeZoom(zoom * stretchedBy.current, stretchFocus.current)
  }

  function readDeskPoint(point: DeskPoint): DeskPoint {
    const down = readFingerOnScreen(deskRef.current, point.down)

    return {
      across: point.across - deskCorner.current.across,
      down: down - deskCorner.current.down,
    }
  }

  function rememberDeskCorner() {
    deskRef.current?.measureInWindow(function rememberCorner(across, down) {
      deskCorner.current = { across, down }
    })
  }

  const pinchHandlers = usePinch({
    onStretch(growth, middle) {
      stretch(growth, readDeskPoint(middle))
    },
    onRelease: finishStretch,
    onDoubleTap(point) {
      const focus = readDeskPoint(point)

      if (zoom > 1) {
        changeZoom(1, focus)
        return
      }

      changeZoom(DOUBLE_TAP_ZOOM, focus)
    },
  })

  useKeepsPageSize(deskRef)

  useWheel(deskRef, function pinchOnTrackpad(turn: WheelTurn) {
    if (turn.isPinch == false) {
      return false
    }

    if (wheelTimer.current != null) {
      clearTimeout(wheelTimer.current)
    }

    stretch(stretchedBy.current * turn.growth, {
      across: turn.stageX,
      down: turn.stageY,
    })
    wheelTimer.current = setTimeout(finishStretch, WHEEL_REST_MILLISECONDS)

    return true
  })

  function followDown(event: NativeSyntheticEvent<NativeScrollEvent>) {
    // Pages that are taken away scroll to the top, but nobody reads there.
    if (isOpened == false) {
      return
    }

    const down = event.nativeEvent.contentOffset.y
    const nextPage = readShownPage(layout, {
      offset: down,
      height: desk.height,
    })

    offset.current = { ...offset.current, down }
    showProgress(down)

    if (Math.abs(down - windowTop) > desk.height / 4) {
      setWindowTop(down)
    }

    setReadPage(nextPage)

    if (nextPage != shownPage) {
      onPageChange?.(nextPage)
    }
  }

  function followAcross(event: NativeSyntheticEvent<NativeScrollEvent>) {
    const across = event.nativeEvent.contentOffset.x

    offset.current = { ...offset.current, across }
  }

  function scrollDownTo(down: number, isNear: boolean) {
    const lowest = Math.max(layout.height - desk.height, 0)
    const target = Math.min(Math.max(down, 0), lowest)

    // Or the pages would go back to where they were about to stand.
    if (waitingOffset.current != null) {
      waitingOffset.current = { ...waitingOffset.current, down: target }
    }

    downRef.current?.scrollTo({
      y: target,
      animated: isNear && isMotionReduced == false,
    })
  }

  // A page nearby is scrolled to. A far one is there at once.
  function goToPage(pageNumber: number) {
    const target = limitPage(pageNumber, pages.length)
    const isNear = Math.abs(target - shownPage) <= 2

    scrollDownTo(readPageTop(layout, target), isNear)
  }

  const followGivenPage = useEffectEvent(function followGivenPage() {
    if (page != null && page != shownPage) {
      goToPage(page)
    }
  })

  useEffect(
    function goToGivenPage() {
      if (page != null) {
        followGivenPage()
      }
    },
    [page],
  )

  function flyTo(nextProgress: number) {
    const hiddenHeight = Math.max(layout.height - desk.height, 0)

    downRef.current?.scrollTo({
      y: nextProgress * hiddenHeight,
      animated: false,
    })
  }

  function scrollToHit(hit: DocumentHit) {
    const hitPage = layout.pages[hit.pageNumber - 1]

    if (hitPage == null) {
      return
    }

    const down = hitPage.top + hit.place.down * hitPage.height
    const middle = hit.place.across + hit.place.width / 2
    const sideRoom = (contentWidth - hitPage.width) / 2
    const across = sideRoom + middle * hitPage.width - desk.width / 2
    const isNear = Math.abs(hit.pageNumber - shownPage) <= 2

    scrollDownTo(down - desk.height * 0.35, isNear)
    acrossRef.current?.scrollTo({
      x: Math.max(across, 0),
      animated: isMotionReduced == false,
    })
  }

  const followShownHit = useEffectEvent(function followShownHit() {
    if (shownHit != null) {
      scrollToHit(shownHit)
    }
  })

  useEffect(
    function goToShownHit() {
      if (shownHitId != null) {
        followShownHit()
      }
    },
    [shownHitId],
  )

  function changeHit(step: 1 | -1) {
    const nextHit = stepHit(shownHits, shownHitId, step)

    if (nextHit == null) {
      return
    }

    setChosenHitId(nextHit.id)

    // The only hit may be out of sight by now.
    if (nextHit.id == shownHitId) {
      scrollToHit(nextHit)
    }
  }

  function changeSearch(nextSearch: string) {
    setChosenHitId(null)
    setSearch(nextSearch)
  }

  function turnSearch() {
    if (isSearchOpen) {
      closeSearch()
      return
    }

    setSearchStart(shownPage)
    setWasPressedOpen(true)
    setIsSearchOpen(true)
  }

  function closeSearch() {
    setIsSearchOpen(false)
    changeSearch('')
  }

  function handleKeyDown(event: KeyDownEvent) {
    const { key, metaKey, ctrlKey } = event.nativeEvent

    if (metaKey || ctrlKey) {
      return
    }

    const nextDown = readKeyedOffset({
      key,
      down: offset.current.down,
      windowHeight: desk.height,
      documentHeight: layout.height,
    })

    if (nextDown != null) {
      event.preventDefault()
      scrollDownTo(nextDown, key != 'Home' && key != 'End')
      return
    }

    switch (key) {
      case '+':
      case '=':
        zoomIn()
        return

      case '-':
        zoomOut()
        return

      case '0':
        zoomBack()
    }
  }

  let searchLabel = words.search

  if (isSearchOpen) {
    searchLabel = words.closeSearch
  }

  const smallPages = hasSmallPages && isReady

  function renderSmallPages(orientation: 'vertical' | 'horizontal') {
    return (
      <SmallPages
        hits={shownHits}
        words={words}
        onPagePress={goToPage}
        orientation={orientation}
        pageNumber={shownPage}
        pages={pages}
        renderPage={renderPage}
      />
    )
  }

  return (
    <View onLayout={measureFrame} style={[styles.frame, style]}>
      <TitleBar description={description} title={title}>
        {onSearchChange != null && isReady && (
          <ViewerButton
            icon="search"
            isOn={isSearchOpen}
            label={searchLabel}
            onPress={turnSearch}
          />
        )}
      </TitleBar>

      {isSearchOpen && isReady && (
        <SearchRow
          hitCount={shownHits.length}
          hitNumber={Math.max(hitPosition, 0) + 1}
          words={words}
          onClose={closeSearch}
          onSearchChange={changeSearch}
          onStep={changeHit}
          search={search}
          searching={searching}
          wasPressedOpen={wasPressedOpen}
        />
      )}

      <View style={styles.middle}>
        {smallPages && isWide && renderSmallPages('vertical')}

        <View
          accessibilityLabel={title}
          dir="ltr"
          onKeyDown={handleKeyDown}
          onLayout={measureDesk}
          onTouchStartCapture={rememberDeskCorner}
          ref={deskRef}
          role="group"
          style={styles.desk}
          tabIndex={0}
          {...pinchHandlers}
        >
          {isReady && (
            <ScrollView
              onContentSizeChange={standAgain}
              onScroll={followDown}
              ref={downRef}
              scrollEventThrottle={16}
              showsVerticalScrollIndicator={false}
              style={styles.pages}
            >
              <ScrollView
                horizontal={true}
                onScroll={followAcross}
                ref={acrossRef}
                scrollEnabled={contentWidth > desk.width}
                scrollEventThrottle={16}
                showsHorizontalScrollIndicator={false}
              >
                <Animated.View
                  style={{
                    width: contentWidth,
                    height: layout.height,
                    transform: [{ scale }],
                    transformOrigin: `${origin.across}px ${origin.down}px`,
                  }}
                >
                  {drawnPages.map(function showPage(placedPage) {
                    const { pageNumber, top, width, height } = placedPage
                    const start = (contentWidth - width) / 2

                    return (
                      <View
                        accessibilityLabel={words.formatPage(
                          pageNumber,
                          pages.length,
                        )}
                        key={placedPage.page.id}
                        role="group"
                        style={[styles.placedPage, { top, start }]}
                      >
                        <PageSheet
                          drawnPage={{
                            page: placedPage.page,
                            pageNumber,
                            width,
                            height,
                            small: false,
                          }}
                          hits={shownHits.filter(function isOnPage(hit) {
                            return hit.pageNumber == pageNumber
                          })}
                          renderPage={renderPage}
                          resting={isFlying == false}
                          shownHitId={shownHitId}
                        />
                      </View>
                    )
                  })}
                </Animated.View>
              </ScrollView>
            </ScrollView>
          )}

          {isReady && layout.height > desk.height + PAGE_GAP && (
            <DocumentRail
              words={words}
              marks={shownHits.map(function markHit({ id, pageNumber, place }) {
                const down = readOffset(layout, {
                  pageNumber,
                  share: place.down,
                })

                return { id, share: down / layout.height }
              })}
              onFlyingChange={setIsFlying}
              onPageChange={goToPage}
              onProgressChange={flyTo}
              pageCount={pages.length}
              pageNumber={shownPage}
              progress={progress}
            />
          )}

          {status == 'loading' && (
            <View style={styles.note}>
              <Spinner
                entrance="none"
                label={words.openingDocument}
                size="md"
              />
            </View>
          )}

          {status == 'failed' && (
            <View style={styles.note}>
              <Text style={styles.noteTitle}>{words.failed}</Text>
              {onRetry != null && (
                <Button
                  entrance="none"
                  label={words.tryAgain}
                  onPress={onRetry}
                  size="sm"
                  variant="outline"
                />
              )}
            </View>
          )}
        </View>
      </View>

      {smallPages && isWide == false && renderSmallPages('horizontal')}

      {isReady && (
        <FootBar
          canZoomIn={zoom < maxZoom}
          canZoomOut={zoom > LEAST_ZOOM}
          hasSmallPages={hasSmallPages}
          isNarrow={frameWidth < NARROW_FRAME}
          words={words}
          onPageChange={goToPage}
          onSmallPagesChange={setHasSmallPages}
          onZoomBack={zoomBack}
          onZoomIn={zoomIn}
          onZoomOut={zoomOut}
          pageCount={pages.length}
          pageNumber={shownPage}
          zoom={zoom}
        />
      )}
    </View>
  )
}

function settle(scale: Animated.Value, settleScale: number) {
  Animated.timing(scale, {
    toValue: 1,
    duration: SETTLE_MILLISECONDS * settleScale,
    easing: Easing.out(Easing.cubic),
    useNativeDriver: canUseNativeDriver(),
  }).start()
}

function readFitWidth(deskWidth: number): number {
  return keepBetween(deskWidth - LEAST_SIDE_ROOM * 2, 1, WIDEST_PAGE)
}

function readPageTop(
  layout: ReturnType<typeof layOutPages>,
  pageNumber: number,
): number {
  const pageTop = readOffset(layout, { pageNumber, share: 0 })

  return Math.max(pageTop - PAGE_GAP, 0)
}

function pickShownHits(hits: readonly DocumentHit[], isSearchOpen: boolean) {
  if (isSearchOpen) {
    return hits
  }

  return NO_HITS
}

interface KeyedScroll {
  key: string
  down: number
  windowHeight: number
  documentHeight: number
}

function readKeyedOffset({
  key,
  down,
  windowHeight,
  documentHeight,
}: KeyedScroll): number | null {
  switch (key) {
    case 'ArrowDown':
      return down + KEY_STEP

    case 'ArrowUp':
      return down - KEY_STEP

    case ' ':
    case 'PageDown':
      return down + windowHeight * 0.9

    case 'PageUp':
      return down - windowHeight * 0.9

    case 'Home':
      return 0

    case 'End':
      return documentHeight

    default:
      return null
  }
}

const FIRST_DESK: DeskSize = { width: 320, height: 420 }
const WIDEST_PAGE = 720
const WIDE_FRAME = 600
const NARROW_FRAME = 280
const DOUBLE_TAP_ZOOM = 2
const KEY_STEP = 64
const SETTLE_MILLISECONDS = 200
const WHEEL_REST_MILLISECONDS = 140

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    frame: {
      width: '100%',
      height: 520,
      overflow: 'hidden',
      borderWidth: 1,
      borderColor: design.border,
      borderRadius: design.radiusExtraLarge,
      borderCurve: 'continuous',
      backgroundColor: design.background,
    },
    middle: {
      flex: 1,
      minHeight: 0,
      flexDirection: 'row',
      borderTopWidth: 1,
      borderTopColor: design.border,
    },
    desk: {
      flex: 1,
      minWidth: 0,
      overflow: 'hidden',
      outlineOffset: -3,
      backgroundColor: design.secondary,
    },
    // Under the ring of the desk, which would be hidden otherwise.
    pages: {
      zIndex: -1,
    },
    placedPage: {
      position: 'absolute',
    },
    note: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      gap: 14,
      padding: 24,
    },
    noteTitle: {
      color: design.foreground,
      fontSize: 15,
      fontWeight: '600',
      textAlign: 'center',
    },
  })

  return styles
}

prepareStyles(createStyles)
