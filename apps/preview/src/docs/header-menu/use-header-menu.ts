import {
  type ComponentType,
  useEffect,
  useEffectEvent,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'

import { findMenuName, findWordName, isInMenus, placePlate } from './menu-page'
import { pickOpenWait } from './menu-pointer'
import type { MenuName } from './menus'
import {
  focusFirstLink,
  focusMenuButton,
  walkThroughPanel,
  walkThroughWords,
} from './walk-menus'

const CLOSE_WAIT = 280

type MenuPanels = Record<MenuName, ComponentType>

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

  const prepare = useEffectEvent(function prepare() {
    loadPanels().catch(console.error)
  })

  const close = useEffectEvent(closeMenu)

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

    if (name == waitingName.current) {
      return
    }

    const wait = pickOpenWait({
      isPanelOpen: menu.isOpen,
      movedSideways: event.movementX,
      movedDown: event.movementY,
    })

    stopWaiting()
    waitingName.current = name
    timer.current = setTimeout(function openAfterWait() {
      openMenu(name, false)
    }, wait)
  })

  const leaveMenus = useEffectEvent(function leaveMenus(event: PointerEvent) {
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
    if (menu.isOpen && isInMenus(event.target) == false) {
      closeMenu()
    }
  })

  const followKey = useEffectEvent(function followKey(event: KeyboardEvent) {
    if (event.key == 'Escape' && menu.isOpen) {
      closeMenu()

      if (isInMenus(document.activeElement)) {
        focusMenuButton(menu.name)
      }

      return
    }

    const wordName = findWordName(event.target)

    if (event.key == 'ArrowDown' && wordName != null) {
      event.preventDefault()
      isEntering.current = true
      openMenu(wordName, true)

      return
    }

    walkThroughWords(event)
    walkThroughPanel(event, menu.name)
  })

  useEffect(function listen() {
    const headerMenu = document.getElementById('header-menu')
    const header = headerMenu?.closest('[role=banner]')
    const listening = new AbortController()
    const { signal } = listening

    function handleNearness() {
      prepare()
    }

    function handlePointerMove(event: PointerEvent) {
      followPointer(event)
    }

    function handlePointerLeave(event: PointerEvent) {
      leaveMenus(event)
    }

    function handlePress(event: MouseEvent) {
      followPress(event)
    }

    function handleOutside(event: Event) {
      closeFromOutside(event)
    }

    function handleKey(event: KeyboardEvent) {
      followKey(event)
    }

    function handleResize() {
      close()
    }

    // The whole header is near enough, so the panels are there in time.
    header?.addEventListener('pointerenter', handleNearness, { signal })
    header?.addEventListener('focusin', handleNearness, { signal })
    headerMenu?.addEventListener('pointermove', handlePointerMove, { signal })
    headerMenu?.addEventListener('pointerleave', handlePointerLeave, { signal })
    headerMenu?.addEventListener('click', handlePress, { signal })
    document.addEventListener('pointerdown', handleOutside, { signal })
    document.addEventListener('focusin', handleOutside, { signal })
    document.addEventListener('keydown', handleKey, { signal })
    window.addEventListener('resize', handleResize, { signal })

    return function stopListening() {
      listening.abort()
    }
  }, [])

  useLayoutEffect(
    function finishOpening() {
      if (menu.isOpen == false || menu.name == null || panels == null) {
        return
      }

      placePlate(menu.name)

      if (isEntering.current) {
        isEntering.current = false
        focusFirstLink(menu.name)
      }
    },
    [menu, panels],
  )

  return { menu, panels, pressButton }
}
