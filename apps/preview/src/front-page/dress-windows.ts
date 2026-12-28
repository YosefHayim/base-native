import type { ThemeMode } from 'touchmade/theme-toggle'

const LAYERS_OF_WEBSITE = ['root', 'theme-scene']
const OPEN_WINDOW = 'body > [data-rows-design] [aria-modal="true"]'

function listLayers(): HTMLElement[] {
  const layers = [...document.querySelectorAll<HTMLElement>('body > div')]

  return layers.filter(function isAddedLater(layer) {
    return LAYERS_OF_WEBSITE.includes(layer.id) == false
  })
}

// Only what is dressed below belongs to the part.
export function hasOpenWindow(): boolean {
  return document.querySelector(OPEN_WINDOW) != null
}

// Menus and sheets stand at the end of the page, outside the part they belong
// to. Many of them are there before they open, and empty. They get the color and
// the light of the part in the middle, also one that is added later, before it
// is drawn. What is already open now belongs to a translator or an add-on.
export function dressWindows(themeMode: ThemeMode): () => void {
  const layersOfOthers = listLayers().filter(function isFilled(layer) {
    return layer.childElementCount > 0
  })

  function listWindows() {
    return listLayers().filter(function isWindow(layer) {
      return layersOfOthers.includes(layer) == false
    })
  }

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
