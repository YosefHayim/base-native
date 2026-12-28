import { placePanel } from './menu-pointer'
import { type MenuName, menus } from './menus'

export function isInMenus(target: EventTarget | null) {
  return target instanceof Element && target.closest('#header-menu') != null
}

export function findMenuName(target: EventTarget | null): MenuName | null {
  if (target instanceof Element == false) {
    return null
  }

  const pointedMenu = menus.find(function holdsTarget({ name }) {
    return target.closest(`#menu-item-${name}`) != null
  })

  return pointedMenu?.name ?? null
}

// Only for the word and its button, not for what is in the panel.
export function findWordName(target: EventTarget | null) {
  if (target instanceof Element && target.closest('.menu-panel') != null) {
    return null
  }

  return findMenuName(target)
}

// Puts the panel below its word, and the plate that all panels share behind it.
// Written past React, because only a drawn panel knows its height.
export function placePlate(name: MenuName) {
  const item = document.getElementById(`menu-item-${name}`)
  const panel = document.getElementById(`menu-panel-${name}`)
  const plate = document.getElementById('menu-plate')
  const openMenu = menus.find(function hasName(menu) {
    return menu.name == name
  })

  if (item == null || panel == null || plate == null || openMenu == null) {
    return
  }

  const word = item.getBoundingClientRect()
  const { left, width } = placePanel({
    wordStart: word.left,
    wordWidth: word.width,
    panelWidth: openMenu.panelWidth,
    windowWidth: document.documentElement.clientWidth,
  })

  panel.style.left = `${left}px`
  panel.style.width = `${width}px`

  plate.style.transform = `translateX(${left}px)`
  plate.style.width = `${width}px`
  plate.style.height = `${panel.offsetHeight}px`
}
