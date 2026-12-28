import {
  type ComponentType,
  useEffect,
  useEffectEvent,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'

import { pickOpenWait, placePanel } from './menu-pointer'
import { type MenuName, menus } from './menus'

export const HEADER_MENU_ID = 'header-menu'

const CLOSE_WAIT = 280

type MenuPanels = Record<MenuName, ComponentType>

interface PanelPlace {
  left: number
  width: number
  height: number
}

interface HeaderMenuState {
  // Stays after closing, so the panel can fade away with its content.
  name: MenuName | null
  isOpen: boolean
  // Opened by a press or a key. It then stays when the mouse leaves.
  isPinned: boolean
  // Another panel was open, so this one grows out of it.
  isGliding: boolean
}

const closedMenu: HeaderMenuState = {
  name: null,
  isOpen: false,
  isPinned: false,
  isGliding: false,
}

// Loaded once per visit.
let loadedPanels: MenuPanels | null = null

export function useHeaderMenu() {
  const [menu, setMenu] = useState(closedMenu)
  const [panels, setPanels] = useState(loadedPanels)
  const [place, setPlace] = useState<PanelPlace | null>(null)

  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const waitingName = useRef<MenuName | null>(null)
  // After a press on a link, the panel stays away until the mouse has left.
  const isResting = useRef(false)
  // Its first link takes the focus as soon as the panel is drawn.
  const isEntering = useRef(false)

  async function loadPanels() {
    if (loadedPanels == null) {
      const { menuPanels } = await import('./menu-panels')

      loadedPanels = menuPanels
    }

    setPanels(loadedPanels)
  }

  function stopWaiting() {
    clearTimeout(timer.current)
    waitingName.current = null
  }

  function openMenu(name: MenuName, isPinned: boolean) {
    stopWaiting()
    loadPanels().catch(console.error)
    setMenu(function openNext(before) {
      return { name, isOpen: true, isPinned, isGliding: before.isOpen }
    })
  }

  function closeMenu() {
    stopWaiting()
    setMenu(function keepName({ name }) {
      return { ...closedMenu, name }
    })
  }

  function pressButton(name: MenuName) {
    const isPinnedOpen = menu.isOpen && menu.name == name && menu.isPinned

    if (isPinnedOpen) {
      closeMenu()

      return
    }

    openMenu(name, true)
  }

  const followPointer = useEffectEvent(function followPointer(
    event: PointerEvent,
  ) {
    if (event.pointerType != 'mouse' || isResting.current) {
      return
    }

    const name = findMenuName(event.target)

    if (name == null || (menu.isOpen && name == menu.name)) {
      stopWaiting()

      return
    }

    const wait = pickOpenWait({
      isPanelOpen: menu.isOpen,
      movedSideways: event.movementX,
      movedDown: event.movementY,
    })

    if (waitingName.current == name) {
      return
    }

    stopWaiting()
    waitingName.current = name
    timer.current = setTimeout(function openAfterWait() {
      openMenu(name, false)
    }, wait)
  })

  const leaveMenu = useEffectEvent(function leaveMenu(event: PointerEvent) {
    isResting.current = false
    stopWaiting()

    if (event.pointerType == 'mouse' && menu.isPinned == false) {
      timer.current = setTimeout(closeMenu, CLOSE_WAIT)
    }
  })

  const followPress = useEffectEvent(function followPress(event: MouseEvent) {
    if (event.target instanceof Element && event.target.closest('a') != null) {
      isResting.current = true
      closeMenu()
    }
  })

  const closeFromOutside = useEffectEvent(function closeFromOutside(
    event: Event,
  ) {
    const isInside =
      event.target instanceof Element &&
      event.target.closest(`#${HEADER_MENU_ID}`) != null

    if (menu.isOpen && isInside == false) {
      closeMenu()
    }
  })

  const followKey = useEffectEvent(function followKey(event: KeyboardEvent) {
    if (event.key == 'Escape' && menu.isOpen) {
      event.stopPropagation()
      closeMenu()
      document.getElementById(`menu-button-${menu.name}`)?.focus()

      return
    }

    const wordName = findWordName(event.target)

    if (event.key == 'ArrowDown' && wordName != null) {
      event.preventDefault()
      openAndEnter(wordName)

      return
    }

    walkWithArrows(event)
  })

  function openAndEnter(name: MenuName) {
    isEntering.current = true
    openMenu(name, true)
  }

  const prepare = useEffectEvent(function prepare() {
    loadPanels().catch(console.error)
  })

  const close = useEffectEvent(closeMenu)

  useEffect(function listen() {
    const element = document.getElementById(HEADER_MENU_ID)
    const header = element?.closest('[role=banner]')
    const listening = new AbortController()
    const { signal } = listening

    function handlePointerMove(event: PointerEvent) {
      followPointer(event)
    }

    function handlePointerLeave(event: PointerEvent) {
      leaveMenu(event)
    }

    function handlePress(event: MouseEvent) {
      followPress(event)
    }

    function handleKey(event: KeyboardEvent) {
      followKey(event)
    }

    function handleOutside(event: Event) {
      closeFromOutside(event)
    }

    function handleNearness() {
      prepare()
    }

    function handleResize() {
      close()
    }

    // The whole header is near enough, so the panels are there in time.
    header?.addEventListener('pointerenter', handleNearness, { signal })
    header?.addEventListener('focusin', handleNearness, { signal })
    element?.addEventListener('pointermove', handlePointerMove, { signal })
    element?.addEventListener('pointerleave', handlePointerLeave, { signal })
    element?.addEventListener('click', handlePress, { signal })
    element?.addEventListener('keydown', handleKey, { signal })
    document.addEventListener('pointerdown', handleOutside, { signal })
    document.addEventListener('focusin', handleOutside, { signal })
    window.addEventListener('resize', handleResize, { signal })

    return function stopListening() {
      listening.abort()
    }
  }, [])

  useLayoutEffect(
    function placeDrawnPanel() {
      if (menu.isOpen == false || menu.name == null || panels == null) {
        return
      }

      setPlace(readPlace(menu.name))

      if (isEntering.current) {
        isEntering.current = false
        document
          .querySelector<HTMLElement>(`#menu-panel-${menu.name} a`)
          ?.focus({ preventScroll: true })
      }
    },
    [menu, panels],
  )

  return { menu, panels, place, pressButton }
}

function findMenuName(target: EventTarget | null): MenuName | null {
  if (target instanceof Element == false) {
    return null
  }

  const pointedMenu = menus.find(function holdsTarget({ name }) {
    return target.closest(`#menu-item-${name}`) != null
  })

  return pointedMenu?.name ?? null
}

// Only for the word and its button, not for what is in the panel.
function findWordName(target: EventTarget | null) {
  if (target instanceof Element && target.closest('.menu-panel') != null) {
    return null
  }

  return findMenuName(target)
}

function readPlace(name: MenuName): PanelPlace | null {
  const item = document.getElementById(`menu-item-${name}`)
  const panel = document.getElementById(`menu-panel-${name}`)
  const openMenu = menus.find(function hasName(menu) {
    return menu.name == name
  })

  if (item == null || panel == null || openMenu == null) {
    return null
  }

  const word = item.getBoundingClientRect()
  const { left, width } = placePanel({
    wordStart: word.left,
    wordWidth: word.width,
    panelWidth: openMenu.panelWidth,
    windowWidth: document.documentElement.clientWidth,
  })

  // The words may wrap in a narrower panel, so it gets its width first.
  panel.style.width = `${width}px`

  return { left, width, height: panel.offsetHeight }
}

const PANEL_STOPS = '.menu-panel[data-open=true] a[data-testid=menu-link]'
const WORD_STOPS = '.menu-item>a,.menu-item>button'

// Sideways through the words, and down and up through the links of a panel.
function walkWithArrows(event: KeyboardEvent) {
  const target = event.target

  if (target instanceof HTMLElement == false) {
    return
  }

  const isWord = target.matches(WORD_STOPS)
  const isPanelLink = target.matches(PANEL_STOPS)
  let step = 0

  if (isWord) {
    step = pickSidewaysStep(event.key, target)
  }

  if (isPanelLink) {
    step = pickDownwardsStep(event.key)
  }

  if (step == 0) {
    return
  }

  event.preventDefault()

  const stopNames = isWord ? WORD_STOPS : PANEL_STOPS
  const stops = [...document.querySelectorAll<HTMLElement>(stopNames)]
  const nextPlace = stops.indexOf(target) + step

  // Above the first link of a panel is the button that opened it.
  if (isPanelLink && nextPlace < 0) {
    document.getElementById(`menu-button-${findMenuName(target)}`)?.focus()

    return
  }

  stops[nextPlace]?.focus()
}

function pickDownwardsStep(key: string) {
  switch (key) {
    case 'ArrowDown':
      return 1

    case 'ArrowUp':
      return -1

    default:
      return 0
  }
}

function pickSidewaysStep(key: string, target: Element) {
  const isRightToLeft = getComputedStyle(target).direction == 'rtl'
  const forwardKey = isRightToLeft ? 'ArrowLeft' : 'ArrowRight'
  const backKey = isRightToLeft ? 'ArrowRight' : 'ArrowLeft'

  switch (key) {
    case forwardKey:
      return 1

    case backKey:
      return -1

    default:
      return 0
  }
}
