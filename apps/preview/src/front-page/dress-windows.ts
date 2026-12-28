import type { ThemeMode } from 'touchmade/theme-toggle'

const LAYERS_OF_WEBSITE = ['root', 'theme-scene']

// Menus and sheets stand at the end of the page, outside the part they belong
// to. Many of them are there before they open, and empty.
function listWindows(): HTMLElement[] {
  const layers = [...document.querySelectorAll<HTMLElement>('body > div')]

  return layers.filter(function isWindow(layer) {
    return LAYERS_OF_WEBSITE.includes(layer.id) == false
  })
}

export function hasOpenWindow(): boolean {
  return listWindows().some(function isOpen(layer) {
    return layer.childElementCount > 0
  })
}

// Gives them the color and the light of the part in the middle, also to one
// that is added later, before it is drawn.
export function dressWindows(themeMode: ThemeMode): () => void {
  function dress() {
    for (const layer of listWindows()) {
      layer.dataset['rowsDesign'] = ''
      layer.dataset['themeScope'] = themeMode
    }
  }

  const pageWatcher = new MutationObserver(dress)

  pageWatcher.observe(document.body, { childList: true })
  dress()

  return function undress() {
    pageWatcher.disconnect()

    for (const layer of listWindows()) {
      delete layer.dataset['rowsDesign']
      delete layer.dataset['themeScope']
    }
  }
}
