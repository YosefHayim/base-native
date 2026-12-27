import {
  createContext,
  type ReactNode,
  type RefObject,
  useContext,
  useMemo,
  useRef,
  useState,
} from 'react'
import {
  findNodeHandle,
  StyleSheet,
  UIManager,
  View,
  type ViewInstance,
} from 'react-native'
import { DesignProvider, useAppDesign } from './design-provider'
import type { Point } from './spread-outlines'
import {
  type PageName,
  type PlacedPiece,
  placePieces,
  type SceneScreen,
} from './theme-scene'
import { PageEdge, SceneArtLayer } from './theme-scene-art'
import { waitForCopies } from './theme-scene-copies'
import { pickBackdrop, pickSceneColors } from './theme-scene-looks'
import { placePiece } from './theme-scene-page-place'
import type {
  SceneFrame,
  ScenePlayer,
  ThemeOfScene,
} from './theme-scene-player'
import type { SceneStageSettings, SceneTheatre } from './theme-scene-stage'

interface ThemeScenePagesProps {
  children: ReactNode
}

interface ScenePages {
  createTheatre: (settings: RefObject<SceneStageSettings>) => SceneTheatre
}

// The app itself is the old page. Everything else is a copy of it.
interface CopiedPage {
  name: string
  page: PageName
  copy: number
  theme: ThemeOfScene
}

interface PageCopyProps {
  children: ReactNode
  name: string
  theme: ThemeOfScene
  color: string
  onReady: (name: string, copyView: ViewInstance | null) => void
}

interface PageLayerProps {
  children: ReactNode
  size: PageSize
  // Without a place it isn't seen.
  placed: PlacedPiece | undefined
  color: string
}

interface PageSize {
  width: number
  height: number
}

// The parts of a view that React Native also knows from browsers.
interface MeasuredView {
  childNodes: Iterable<unknown>
  scrollLeft: number
  scrollTop: number
  getBoundingClientRect: () => PageSize & { left: number; top: number }
}

export const sharedScenePages = createContext<ScenePages | null>(null)

// Put it around a screen. While a scene plays, that screen is drawn a second time
// in the new theme, at the same scroll place. The second one takes no touch, isn't
// read out, and leaves with the scene.
export function ThemeScenePages({ children }: ThemeScenePagesProps) {
  const outerPages = useContext(sharedScenePages)

  if (outerPages != null) {
    return children
  }

  return <BothPages>{children}</BothPages>
}

function BothPages({ children }: ThemeScenePagesProps) {
  const { light, dark } = useAppDesign()
  const rootRef = useRef<ViewInstance>(null)
  const firstPageRef = useRef<ViewInstance>(null)
  const pagesInPlace = useRef(new Set<string>())
  const stopWaiting = useRef<(areInPlace: boolean) => void>(doNothing)
  const [frame, setFrame] = useState<SceneFrame | null>(null)
  const [copies, setCopies] = useState<CopiedPage[]>([])

  const pages = useMemo(function describePages(): ScenePages {
    return { createTheatre }

    function createTheatre(settings: RefObject<SceneStageSettings>) {
      return buildTheatre({
        isSecondPage: false,
        settings,
        rootRef,
        showFrame: setFrame,
        showCopies,
        removeCopies,
      })
    }

    async function showCopies(newCopies: CopiedPage[]) {
      const waiting = waitForCopies()

      stopWaiting.current(false)
      stopWaiting.current = waiting.stop
      pagesInPlace.current.clear()
      setCopies(newCopies)

      const areInPlace = await waiting.areInPlace

      // Copies that come too late must not show up in the middle of the scene.
      if (areInPlace == false && stopWaiting.current == waiting.stop) {
        setCopies([])
      }

      return areInPlace
    }

    function removeCopies() {
      stopWaiting.current(false)
      setCopies([])
    }
  }, [])

  function handleCopyLayout(name: string, copyView: ViewInstance | null) {
    scrollToSamePlace(firstPageRef.current, copyView)
    pagesInPlace.current.add(name)

    if (pagesInPlace.current.size < copies.length) {
      return
    }

    const tellReady = stopWaiting.current

    // The scroll place reaches the screen one picture later.
    requestAnimationFrame(function startScene() {
      requestAnimationFrame(function tellPagesAreReady() {
        tellReady(true)
      })
    })
  }

  const colors = { light: pickSceneColors(light), dark: pickSceneColors(dark) }
  const size = frame?.screen ?? { width: 0, height: 0 }
  const hasBothPages = copies.length > 0 && frame != null
  let placedPieces: PlacedPiece[] = [WHOLE_FIRST_PAGE]
  let oldTheme: ThemeOfScene = 'light'
  let backdrop = {}

  if (hasBothPages) {
    placedPieces = placePieces(frame.picture.pieces)
    backdrop = {
      backgroundColor: pickBackdrop(frame.picture, { light, dark }),
    }
  }

  if (frame?.isGettingDark == false) {
    oldTheme = 'dark'
  }

  function findPiece(page: PageName, copy: number) {
    return placedPieces.find(function isThisCopy(placed) {
      return placed.piece.page == page && placed.copy == copy
    })
  }

  return (
    <sharedScenePages.Provider value={pages}>
      <View collapsable={false} ref={rootRef} style={[looks.pages, backdrop]}>
        <PageLayer
          color={colors[oldTheme].page}
          placed={findPiece('old', 0)}
          size={size}
        >
          <View collapsable={false} ref={firstPageRef} style={looks.page}>
            {children}
          </View>
        </PageLayer>

        {copies.map(function showCopy({ name, page, copy, theme }) {
          return (
            <PageLayer
              key={name}
              color={colors[theme].page}
              placed={findPiece(page, copy)}
              size={size}
            >
              <PageCopy
                color={colors[theme].page}
                name={name}
                theme={theme}
                onReady={handleCopyLayout}
              >
                {children}
              </PageCopy>
            </PageLayer>
          )
        })}

        {frame != null && (
          <SceneArtLayer
            colors={colors}
            frame={frame}
            hasBothPages={hasBothPages}
          />
        )}
      </View>
    </sharedScenePages.Provider>
  )
}

function PageCopy({ name, theme, color, children, onReady }: PageCopyProps) {
  const copyRef = useRef<ViewInstance>(null)

  function handleLayout() {
    onReady(name, copyRef.current)
  }

  return (
    <View
      accessibilityElementsHidden
      aria-hidden
      collapsable={false}
      importantForAccessibility="no-hide-descendants"
      pointerEvents="none"
      ref={copyRef}
      style={[looks.page, { backgroundColor: color }]}
      onLayout={handleLayout}
    >
      <sharedScenePages.Provider value={SECOND_PAGE}>
        <DesignProvider colorMode={theme}>{children}</DesignProvider>
      </sharedScenePages.Provider>
    </View>
  )
}

// The same three views at rest and in a scene, so the app never starts anew.
function PageLayer({ children, size, placed, color }: PageLayerProps) {
  const piece = placed?.piece
  const { board, frame, content } = placePiece(piece, size)
  const cut = piece?.cut

  return (
    <View
      collapsable={false}
      pointerEvents="box-none"
      style={[looks.layer, board, { zIndex: placed?.place ?? 0 }]}
    >
      {cut != null && cut.phoneCut.kind != 'box' && (
        <PageEdge color={color} cut={cut} size={size} />
      )}

      <View
        key="frame"
        collapsable={false}
        pointerEvents="box-none"
        style={[looks.layer, frame]}
      >
        <View
          collapsable={false}
          pointerEvents="box-none"
          style={[looks.page, content]}
        >
          {children}
        </View>

        {piece?.shade != null && (
          <View
            pointerEvents="none"
            style={[looks.layer, looks.shade, { opacity: piece.shade }]}
          />
        )}
      </View>
    </View>
  )
}

function listCopies(
  oldTheme: ThemeOfScene,
  newTheme: ThemeOfScene,
  furtherCopies: { old: number; new: number },
): CopiedPage[] {
  const oldPages = [...Array(furtherCopies.old).keys()].map(
    function nameOldCopy(place): CopiedPage {
      const copy = place + 1

      return { name: `old-${copy}`, page: 'old', copy, theme: oldTheme }
    },
  )

  const newPages = [...Array(furtherCopies.new + 1).keys()].map(
    function nameNewCopy(copy): CopiedPage {
      return { name: `new-${copy}`, page: 'new', copy, theme: newTheme }
    },
  )

  return [...oldPages, ...newPages]
}

function buildTheatre({
  isSecondPage,
  settings,
  rootRef,
  showFrame,
  showCopies,
  removeCopies,
}: {
  isSecondPage: boolean
  settings: RefObject<SceneStageSettings>
  rootRef: RefObject<ViewInstance | null>
  showFrame: (frame: SceneFrame | null) => void
  // Ends when every copy is in its place. False when that took too long.
  showCopies: (copies: CopiedPage[]) => Promise<boolean>
  removeCopies: () => void
}): SceneTheatre {
  // The scene moves the page with the button in it, so its place is read before.
  let screenAtStart: SceneScreen | null = null

  function measure(): SceneScreen | null {
    const root = readView(rootRef.current)?.getBoundingClientRect()
    const button = readView(
      settings.current.buttonRef.current,
    )?.getBoundingClientRect()

    if (root == null || button == null) {
      return null
    }

    return {
      width: root.width,
      height: root.height,
      button: {
        x: button.left - root.left + button.width / 2,
        y: button.top - root.top + button.height / 2,
      },
    }
  }

  function close() {
    screenAtStart = null
    removeCopies()
    showFrame(null)
  }

  // The app learns the new theme only here, when the change is decided.
  async function leaveTheme(theme: ThemeOfScene) {
    if (settings.current.readAppTheme() != theme) {
      await settings.current.changeAppTheme(theme, false)
    }
  }

  return {
    isSecondPage,
    show: showFrame,
    open() {},
    connect: connectNothing,
    close,

    clear(theme) {
      leaveTheme(theme)
      close()
    },

    readAppTheme() {
      return settings.current.readAppTheme()
    },

    measure() {
      return screenAtStart ?? measure()
    },

    openPages({ newTheme, furtherCopies }) {
      const oldTheme = settings.current.readAppTheme()

      screenAtStart = measure()

      return showCopies(listCopies(oldTheme, newTheme, furtherCopies))
    },

    async closePages(theme) {
      await leaveTheme(theme)
      removeCopies()
      screenAtStart = null
    },
  }
}

// On a phone the button hands over its touches itself.
function connectNothing(_player: ScenePlayer) {
  return function disconnectNothing() {}
}

function readView(view: unknown): MeasuredView | null {
  // React Native's types don't list these parts of a view yet.
  return view as MeasuredView | null
}

// Both pages are built the same, so their lists stand at the same places.
function scrollToSamePlace(firstPage: unknown, secondPage: unknown) {
  const firstView = readView(firstPage)
  const secondView = readView(secondPage)

  if (firstView == null || secondView == null) {
    return
  }

  if (firstView.scrollTop > 0 || firstView.scrollLeft > 0) {
    scrollTo(secondView, { x: firstView.scrollLeft, y: firstView.scrollTop })
  }

  const secondChildren = [...(secondView.childNodes ?? [])]

  for (const [place, child] of [...(firstView.childNodes ?? [])].entries()) {
    scrollToSamePlace(child, secondChildren[place])
  }
}

function scrollTo(list: MeasuredView, { x, y }: Point) {
  const tag = findNodeHandle(list as never)

  if (tag != null) {
    // React Native takes the name of a command, but its types only know numbers.
    UIManager.dispatchViewManagerCommand(tag, 'scrollTo' as never, [
      x,
      y,
      false,
    ])
  }
}

// The second page has no place of its own, so nothing ever plays in it.
const SECOND_PAGE: ScenePages = {
  createTheatre(settings) {
    return buildTheatre({
      isSecondPage: true,
      settings,
      rootRef: { current: null },
      showFrame: doNothing,
      removeCopies: doNothing,

      async showCopies() {
        return false
      },
    })
  },
}

function doNothing() {}

const WHOLE_FIRST_PAGE: PlacedPiece = {
  piece: { page: 'old' },
  copy: 0,
  place: 1,
}

const SHADE_COLOR = '#000000'

const looks = StyleSheet.create({
  pages: {
    flex: 1,
    overflow: 'hidden',
  },
  layer: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
  page: {
    flex: 1,
  },
  shade: {
    backgroundColor: SHADE_COLOR,
  },
})
