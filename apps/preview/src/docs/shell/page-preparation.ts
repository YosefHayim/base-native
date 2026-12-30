import type { Href } from 'expo-router'
import { type RouteNode, useRouteNode } from 'expo-router/build/Route'
import { createContext, useCallback, useContext, useRef } from 'react'
import { preparePageParts } from '@/docs/component-page/late-page-sections'

declare global {
  interface Navigator {
    // Not in every browser.
    connection?: { saveData: boolean }
  }
}

type PreparePage = (href: Href) => void

// Loads a page before it is opened, so that it is there at once.
export const PagePreparationContext = createContext<PreparePage>(ignorePage)

function ignorePage(_href: Href) {}

// A mouse on its way over many names asks for none of them.
export const REST_TIME = 65

export function usePreparePage(): PreparePage {
  const layoutNode = useRouteNode()

  // Always the same one. A new one would wake every part of the page that still
  // waits for its script.
  return useCallback(
    function preparePage(href) {
      const pageNode = layoutNode?.children.find(function leadsThere(child) {
        return isPageOf(child, href)
      })

      if (pageNode == null || navigator.connection?.saveData == true) {
        return
      }

      if (String(href).startsWith('/components/')) {
        preparePageParts()
      }

      // A page that is lost here is asked for again when it is opened.
      Promise.resolve(pageNode.loadRoute()).catch(function waitUntilOpened() {})
    },
    [layoutNode],
  )
}

// The names that Expo gives to the files of the pages.
export function isPageOf({ route }: Pick<RouteNode, 'route'>, href: Href) {
  if (href == '/') {
    return route == 'index'
  }

  return `/${route}` == href || `/${route}` == `${href}/index`
}

// For a mouse and for the keyboard. A finger opens a page without pointing at
// it first.
export function usePreparationOnRest(href: Href) {
  const preparePage = useContext(PagePreparationContext)
  const restTimer = useRef<ReturnType<typeof setTimeout>>(undefined)

  function stopResting() {
    clearTimeout(restTimer.current)
  }

  function startResting() {
    stopResting()

    restTimer.current = setTimeout(function prepareAfterRest() {
      preparePage(href)
    }, REST_TIME)
  }

  return { startResting, stopResting }
}
